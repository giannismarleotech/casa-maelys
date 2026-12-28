import {useEffect,useRef,useState} from 'react'
import {validMinimum} from './pricing.js'
import {defaults,read} from './content'
import {labels} from './photo'
import {Monitor,Smartphone,Upload,Undo2} from 'lucide-react'
const pages={'':'Home',appartement:'Appartement',fotos:'Foto’s',omgeving:'Omgeving',prijzen:'Prijzen',beschikbaarheid:'Beschikbaarheid',contact:'Contact',privacy:'Privacy'}
const rates=['Laagseizoen · november – maart','Tussenseizoen · april, mei en oktober','Hoogseizoen · juni en september','Schoolvakanties · juli en augustus']
const fields={year:'Prijsjaar',clean:'Eindschoonmaak (€)',bond:'Waarborg t.e.m. 28 nachten (€)',longBond:'Waarborg vanaf 29 nachten (€)',kwh:'Inbegrepen kWh per week',extra:'Extra per kWh (€)',tel:'Telefoon en WhatsApp (+landcode)',email:'E-mail',fb:'Facebook-link',map:'Google Maps-link'}
export default function Studio({token,mode}:any){
 const [saved,S]=useState<any>(),[draft,D]=useState<any>(),[msg,N]=useState(''),[busy,B]=useState(false),[page,P]=useState(''),[mobile,M]=useState(false),[items,I]=useState<Map<string,Text[]>>(new Map()),[key,K]=useState(''),[slot,H]=useState(''),[rev,R]=useState(0)
 const frame=useRef<HTMLIFrameElement>(null)
 const dirty=saved&&draft!==saved.settings
 const visual=mode==='Website',price=mode==='Prijzen',album=mode==='Hoofdfoto’s'
 function load(){read().then(v=>{S(v);D(v.settings);N('')}).catch(()=>N('Gegevens laden mislukt.'))}
 useEffect(load,[])
 useEffect(()=>{
 const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}}
 window.addEventListener('beforeunload',warn)
 return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
 useEffect(()=>{K('');H('');I(new Map())},[page,mode,rev])
 useEffect(()=>()=>{delete (window as any).studioReady;delete (window as any).studioDraft},[])
 if(!draft)return <div>{msg||'Website laden…'} {msg&&<button onClick={load}>Opnieuw</button>}</div>
 function set(ch:any){D({...draft,...ch});N('')}
 function reset(){D(saved.settings);R(rev+1);N('')}
 function select(k:string){H('');K(k);items.get(k)?.[0].parentElement?.scrollIntoView({block:'center'})}
 function edit(v:string){
 const copy={...draft.copy},raw=key.slice(key.indexOf('|')+1)
 if(v===raw)delete copy[key];else copy[key]=v
 items.get(key)?.forEach(node=>{node.data=(node.data.match(/^\s*/)?.[0]||'')+v+(node.data.match(/\s*$/)?.[0]||'')})
 set({copy})
 }
 ;(window as any).studioDraft={...draft,extra:Number(draft.extra)}
 ;(window as any).studioReady=(win:Window,map:Map<string,Text[]>)=>{
 if(win!==frame.current?.contentWindow)return
 I(map)
 const doc=win.document
 const css=doc.createElement('style');css.textContent='[data-edit],img[data-slot]{cursor:pointer!important}[data-edit]:hover,img[data-slot]:hover{outline:2px dashed #df7139;outline-offset:3px}.reveal{opacity:1!important;transform:none!important}'
 doc.head.append(css)
 for(const [k,nodes] of map)for(const n of nodes)n.parentElement?.setAttribute('data-edit',k)
 doc.addEventListener('click',e=>{
 const el=e.target as HTMLElement,photo=el.closest('[data-slot]'),t=el.closest('[data-edit]')
 if(photo){H(photo.getAttribute('data-slot')!);K('')}
 else if(t){H('');K(t.getAttribute('data-edit')!)}
 },true)
 }
 async function publish(){
 if(!validMinimum(draft.minNights)){N('Kies bij Prijzen een geheel aantal van 2 tot 365 nachten of zet de minimumduur uit.');return}
 if(!confirm('Alle wijzigingen op de openbare website publiceren?'))return
 B(true)
 try{
 const r=await fetch('/api?website',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({settings:draft,version:saved.version})})
 if(!r.ok){N(r.status===409?'Iemand anders heeft gepubliceerd. Herlaad het dashboard en controleer de wijzigingen.':r.status===403?'Meld je opnieuw aan.':'Controleer prijzen, links en lege teksten. Geen wijzigingen gepubliceerd.');return}
 S({settings:draft,version:(await r.json()).version});N('Gepubliceerd. Open de website om het resultaat te bekijken.')
 }catch{N('Verbinding onderbroken. Controleer de website.')}finally{B(false)}
 }
 const albumList=draft.album||[]
 async function upload(files:File[]){
 if(!files.length)return
 if(files.length+albumList.length>80){N('Kies maximaal '+(80-albumList.length)+' nieuwe foto’s.');return}
 B(true)
 const additions=[],failed=[]
 for(const file of files){
 N('Foto '+(1+additions.length+failed.length)+' van '+files.length+' verwerken…')
 let stage='Kan foto niet openen. Download ze eerst op je toestel.'
 try{
 let jpeg:Blob
 try{jpeg=await compressImage(file)}catch{
 const header=new TextDecoder().decode(await file.slice(0,40).arrayBuffer())
 if(!/ftyp(heic|heix|mif1|hevc|hevx|heis)/i.test(header)&&!/^image\/hei[cf]/i.test(file.type)&&!/.+\.hei[cf]$/i.test(file.name))throw Error()
 N('iPhone-foto omzetten…')
 stage='Omzetten mislukt. Kies in Foto’s bij Opties de meest compatibele versie.'
 const convert=await loadHeic()
 const result=await convert({blob:file,toType:'image/jpeg',quality:.92})
 jpeg=await compressImage(Array.isArray(result)?result[0]:result)
 }
 stage='Verbinding onderbroken. Probeer opnieuw.'
 N('Foto '+(1+additions.length+failed.length)+' van '+files.length+' opslaan…')
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000)
 const res=await fetch('/api?beeld',{method:'POST',headers:{'X-Casa':'photo','Content-Type':'image/jpeg'},body:await jpeg.arrayBuffer(),signal:controller.signal}).finally(()=>clearTimeout(timer))
 if(!res.ok){stage=res.status===403?'Toegang geweigerd. Meld je opnieuw aan.':'Opslaan mislukt ('+res.status+').';throw Error()}
 const {id}=await res.json()
 if(!Number.isSafeInteger(id))throw Error()
 additions.push({id,title:'Casa Maëlys del Sol – foto '+(albumList.length+additions.length+1),group:'Binnen'})
 }catch{failed.push(file.name+' — '+stage)}
 }
 if(additions.length)set({album:[...additions,...albumList]})
 B(false);N((additions.length===1?'1 foto klaar. ':additions.length?additions.length+' foto’s klaar. ':'')+(failed.length?'Niet geladen: '+failed.join(', '):''))
 }
 function move(i:number,j:number){
 const a=albumList.slice()
 a.splice(j,0,...a.splice(i,1));set({album:a})
 }
 function remove(id:number){
 if(draft.slides.includes(id)||Object.values(draft.photos).includes(id)){N('Vervang deze foto eerst waar ze op de website gebruikt wordt.');return}
 if(confirm('Foto uit de galerij verwijderen bij de volgende publicatie?'))set({album:albumList.filter(x=>x.id!==id)})
 }
 const pick=(id:number,fn:any)=><select value={id} onChange={e=>fn(+e.target.value)}>{Object.entries({...labels,...Object.fromEntries(albumList.map(x=>[x.id,x.title]))}).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
 return <div className="studio">{!album&&<><div className="dashLine tools"><b>{dirty?'Ongepubliceerde wijzigingen':'Websitebeheer'}</b><div className="util"><button disabled={busy||!dirty} onClick={()=>confirm('Alle wijzigingen sinds de laatste publicatie wissen?')&&reset()}><Undo2 size={16}/>Terugzetten</button><button disabled={busy||!dirty} className="cta" onClick={publish}><Upload size={16}/>{busy?'Bezig…':'Publiceren'}</button></div></div>
 <div role="status">{msg}</div></>}
 <fieldset disabled={busy}>
 {visual?<><div className="dashLine"><select aria-label="Pagina" value={page} onChange={e=>P(e.target.value)}>{Object.entries(pages).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><div className="util"><button aria-pressed={!mobile} onClick={()=>M(false)}><Monitor size={17}/>Breed</button><button aria-pressed={mobile} onClick={()=>M(true)}><Smartphone size={17}/>Mobiel</button></div></div>
 <div className="canvas"><div className="inspector"><b>Tekst of foto wijzigen</b><p>Klik in het voorbeeld of kies een tekst hieronder. Dezelfde tekst op deze pagina wijzigt overal mee. Kop- en voettekst gelden voor de hele site.</p>
 <select aria-label="Tekst kiezen" value={key} onChange={e=>select(e.target.value)}><option value="">Tekst kiezen…</option>{Array.from(items.keys()).map(k=><option key={k} value={k}>{k.split('|').slice(1).join('|').slice(0,65)}</option>)}</select>
 {key&&<><textarea aria-label="Nieuwe tekst" rows={6} maxLength={5000} value={draft.copy[key]??key.slice(key.indexOf('|')+1)} onChange={e=>edit(e.target.value)}/><button className="under" onClick={()=>edit(key.slice(key.indexOf('|')+1))}>Originele tekst</button></>}
 {slot&&<label>Foto uit de collectie{pick(draft.photos[slot]||+slot.split('|')[1],(n:number)=>{set({photos:{...draft.photos,[slot]:n}});const img=frame.current!.contentDocument!.querySelector('img[data-slot="'+slot+'"]')!;img.removeAttribute('srcset');img.setAttribute('src',n>=1000?'/api?beeld='+n:'/beelden/'+n+'-960.webp')})}</label>}
 <p>Wijzig tarieven, contactgegevens en hoofdfoto’s via het zijmenu.</p></div>
 <iframe ref={frame} key={page+rev} title="Websitevoorbeeld" style={{maxWidth:mobile?390:'100%'}} src={'/'+page+'?studio'}/></div></>:album?<fieldset disabled={busy} style={{border:0,minWidth:0,padding:0,margin:0}}>
 <style>{'.studio .casaPhotos{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,165px),1fr));gap:12px;margin:12px 0}.studio .casaPhotos summary,.studio .casaCover summary{padding:12px 3px;cursor:pointer;font-weight:600}.studio .casaPhotos button{min-height:44px}.studio .casaPhotos input,.studio .casaPhotos select{width:100%;min-width:0;font-size:16px;box-sizing:border-box}'}</style>
 <div style={{display:'grid',gap:10,marginBottom:14}}>
 <label style={{position:'relative',display:'grid',placeItems:'center',minHeight:54,fontSize:17,fontWeight:600,borderRadius:14,background:'#124e51',color:'white',overflow:'hidden'}}>{dirty?'Nog foto’s toevoegen':'Foto’s uit je galerij toevoegen'}
 <input id="casaChoose" aria-label="Foto’s uit je galerij toevoegen" type="file" accept="image/*" multiple style={{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',opacity:0,cursor:'pointer',margin:0}} onChange={async e=>{const input=e.currentTarget;try{await upload(Array.from(input.files||[]))}finally{input.value=''}}}/></label>
 <div role="status" style={{overflowWrap:'anywhere'}}>{msg||(!dirty?'Kies één of meer foto’s uit je galerij.':'Bekijk je wijzigingen en zet ze daarna online.')}</div>
 {dirty&&<button type="button" className="cta" onClick={publish} style={{width:'100%',justifyContent:'center',minHeight:54,fontSize:17,borderRadius:14}}>{busy?'Even geduld…':'Publiceren'}</button>}
 {dirty&&<button type="button" onClick={()=>confirm('Alle wijzigingen sinds de laatste publicatie wissen?')&&reset()}>Wijzigingen annuleren</button>}
 {!dirty&&!busy&&msg.startsWith('Gepubliceerd')&&<a href="/fotos" target="_blank" rel="noopener">Bekijk de galerij</a>}
 </div>
 <details className="casaCover"><summary>De 5 hoofdfoto’s op de startpagina wijzigen</summary><div className="photoSet">{draft.slides.map((id:number,j:number)=><label key={j}>Foto {j+1}<img src={id>=1000?'/api?beeld='+id:'/beelden/'+id+'-480.webp'} alt={labels[id]}/>{pick(id,(v:number)=>set({slides:draft.slides.map((x:number,i:number)=>i===j?v:x)}))}</label>)}</div></details>
 {albumList.length>0&&<h3>Mijn foto’s ({albumList.length})</h3>}
 <div className="casaPhotos">
 {albumList.map((x,i)=><div key={x.id} draggable onDragStart={e=>e.dataTransfer.setData('text/casa',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const n=e.dataTransfer.getData('text/casa');if(n!==''&&albumList[+n])move(+n,i)}} style={{background:'white',padding:10,borderRadius:14,minWidth:0,alignSelf:'start'}}>
 <img draggable={false} loading="lazy" src={'/api?beeld='+x.id} style={{width:'100%',height:140,objectFit:'contain',borderRadius:10}} alt={x.title}/>
 <details><summary>Foto aanpassen</summary>
 <input aria-label="Fotobeschrijving" maxLength={100} value={x.title} onChange={e=>set({album:albumList.map(y=>y===x?{...x,title:e.target.value}:y)})}/>
 <select aria-label="Categorie" value={x.group} onChange={e=>set({album:albumList.map(y=>y===x?{...x,group:e.target.value}:y)})}>{['Binnen','Buiten','Omgeving'].map(g=><option key={g}>{g}</option>)}</select>
 <div style={{display:'flex',gap:6,flexWrap:'wrap'}}><button disabled={!i} onClick={()=>move(i,i-1)}>Eerder</button><button disabled={i===albumList.length-1} onClick={()=>move(i,i+1)}>Later</button><button onClick={()=>remove(x.id)}>Verwijder</button></div></details></div>)}
 </div></fieldset>:
 <>{price&&<div className="settings" style={{marginBottom:20,borderLeft:'4px solid #d59b48',padding:'18px',background:'#fff9ed',borderRadius:12}}>
 <h2>Minimumverblijf</h2>
 <div className="dashPair">
 <label>Online aanvragen<select disabled={busy} value={draft.minNights===1?'off':'on'} onChange={e=>set({minNights:e.target.value==='off'?1:11})}>
 <option value="off">Geen minimum</option><option value="on">Minimum instellen</option></select></label>
 {draft.minNights!==1&&<label>Minimumaantal nachten<input disabled={busy} type="number" min={2} max={365} step={1} inputMode="numeric" value={draft.minNights} onChange={e=>set({minNights:e.target.value===''?'':+e.target.value===1?'1':+e.target.value})}/></label>}
 </div>
 <p aria-live="polite">{draft.minNights===1?'Gasten kunnen elke vrije periode aanvragen. De website vermeldt geen minimumduur.':validMinimum(draft.minNights)?'Gasten kunnen vanaf '+draft.minNights+' nachten een aanvraag sturen.':'Vul een geheel aantal van 2 tot 365 nachten in.'}</p>
 <small>Klik op Publiceren om dit toe te passen. Bestaande aanvragen, boekingen en handmatig ingevoerde verblijven blijven ongewijzigd.</small></div>}
 <div className="settings"><h2>{price?'Weekprijzen en kosten':'Contact en sociale media'}</h2><p>{price?'De rekentool en het aanvraagformulier gebruiken deze tarieven. Afgesproken boekingsbedragen blijven behouden.':'Deze gegevens gelden voor de hele website, inclusief de WhatsApp-knop.'}</p>
 <div className="dashPair">{price&&rates.map((title,i)=><label key={title}>{title} (€)<input type="number" step=".01" min="0.01" value={draft.rates[i]} onChange={e=>set({rates:draft.rates.map((x:number,j:number)=>i===j?(e.target.value===''?'':+e.target.value):x)})}/></label>)}
 {Object.entries(fields).filter(([k])=>price===(typeof (defaults as any)[k]==='number')).map(([k,l])=><label key={k}>{l}<input type={price?'number':k==='email'?'email':k==='tel'?'tel':'url'} step={k==='year'?1:0.01} value={draft[k]} onChange={e=>set({[k]:price&&e.target.value!==''?+e.target.value:e.target.value})}/></label>)}</div></div></>}
 </fieldset></div>
}


async function loadHeic(){
 if(!(window as any).heic2any)await new Promise<void>((ready,fail)=>{
 const script=document.createElement('script')
 script.src='/heic2any-0.0.4.js';script.onload=()=>ready();script.onerror=fail
 document.head.appendChild(script)
 })
 return (window as any).heic2any
}
async function compressImage(file:Blob){
 const img=new Image(),url=URL.createObjectURL(file)
 try{
 try{img.src=url;await img.decode()}catch{
 const src=await new Promise<string>((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(String(reader.result));reader.onerror=no;reader.readAsDataURL(file)})
 await new Promise<void>((ok,no)=>{img.onload=()=>ok();img.onerror=no;img.src=src})
 }
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')!
 try{
 for(const edge of [1920,1440,1080,800]){
 const scale=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
 canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
 canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',.84))
 if(blob&&blob.size<=950000)return blob
 }
 throw Error()
 }finally{canvas.width=canvas.height=1}
 }finally{img.removeAttribute("src");URL.revokeObjectURL(url)}
}
