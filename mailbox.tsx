import {useEffect,useRef,useState} from 'react'
import {sender,ownerInbox,initial,triggers,names,renderMail,htmlMail,sample,tokens} from './letters.js'
const labels:any={betaling:'Betaalinstructies en termijn',adres:'Volledig aankomstadres',parking:'Parkeerinstructies',sleutels:'Sleuteloverdracht',wifi:'Wifi-instructies',uitchecken:'Vertrekinstructies'}
export default function Mailbox({token,rows,open,active,booking,clear}:any){
 const [saved,S]=useState<any>(),[draft,D]=useState<any>(),[index,I]=useState(0),[tab,T]=useState(0),[notice,N]=useState(''),[busy,B]=useState(false),[filter,F]=useState(''),[logs,L]=useState<any[]>([]),[preview,P]=useState('')
 const input=useRef<HTMLTextAreaElement>(null),seq=useRef(0)
 const dirty=draft&&saved?.config!==draft
 const url='/api?mails'+(filter?'&booking='+encodeURIComponent(filter):'')
 async function call(data?:any){
 const r=await fetch(url,{headers:{'Content-Type':'application/json'},method:data?'POST':'GET',body:data?JSON.stringify({...data,version:saved.version}):undefined,cache:'no-store'})
 if(!r.ok)throw Error(({400:'Controleer de velden en de namen tussen accolades.',403:'Meld je opnieuw aan.',409:'Een andere beheerder heeft wijzigingen opgeslagen. Kopieer je tekst en herlaad eerst.',422:'Controleer de boekingsstatus, de waarborg en de ontbrekende velden.',428:'Controleer de Brevo-koppeling en de verzendschakelaar.',429:'Er staat al een mail klaar of er is net verzonden. Wacht even.'} as any)[r.status]||'Ophalen of bewaren mislukt.')
 return r.json()
 }
 async function refresh(full=false){
 const id=++seq.current
 try{const r=await call();if(id!==seq.current)return
 L(r.logs)
 if(full){S(r);D(r.config);N('')}
 else {
 S((s:any)=>s?{...s,connected:r.connected,heartbeat:r.heartbeat}:r)
 D((current:any)=>current??r.config)
 }
 }catch(e:any){N(e.message)}
 }
 useEffect(()=>{if(active&&booking){F(booking);T(2);clear()}},[active,booking])
 useEffect(()=>{if(!active)return;refresh();const id=setInterval(()=>refresh(),20000);return()=>{seq.current++;clearInterval(id)}},[active,filter])
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty])
 if(!draft)return <div>{notice||'E-mails laden…'} {notice&&<button onClick={()=>refresh(true)}>Opnieuw</button>}</div>
 const t=draft.templates[index],guest=rows.find((x:any)=>x.id===preview)
 const m=renderMail(draft,index,guest?{...guest,antwoord:sample.antwoord}:sample)
 function set(o:any){D({...draft,...o});N('')}
 function edit(o:any){set({templates:draft.templates.map((a:any,i:number)=>i===index?{...a,...o}:a)})}
 async function send(action:string,id?:string){
 if(action==='save'&&draft.live&&!saved.config.live&&!confirm('Automatische mails inschakelen voor nieuwe aanvragen, statuswijzigingen en geplande verblijven?'))return
 if(action==='resend'&&!confirm('Een nieuw bericht met de actuele tekst en boekingsgegevens versturen?'))return
 if(action==='test'&&!confirm('Stuur een test met voorbeeldgegevens naar '+ownerInbox+'?'))return
 B(true);N('')
 try{
 const r=await call({action,id,kind:index,...(action==='save'?{config:draft}:{})})
 if(action==='save'){S({...saved,config:draft,version:r.version});N('Alle e-mailinstellingen zijn opgeslagen.')}
 else{N('Aangeboden voor verzending. Controleer de verzendgeschiedenis.');await refresh()}
 }catch(e:any){N(e.message)}finally{B(false)}
 }
 return <div className="studio mails">
 <div className="mailBanner"><b>Meldingen en antwoorden · {ownerInbox}</b><span>{saved.connected?'Verzonden via '+sender+'':'Verzending niet gereed · controleer Brevo-sleutel en planner'}</span><strong>{saved.config.live&&saved.connected?'Automatisch aan':'Automatisch uit'}</strong></div>
 <div className="dashLine"><div className="util">{['Sjablonen','Praktische gegevens','Verzendgeschiedenis'].map((l,i)=><button key={i} aria-pressed={tab===i} onClick={()=>T(i)}>{l}</button>)}</div>
 <div className="util"><button style={{visibility:dirty?"visible":"hidden"}} disabled={!dirty||busy} onClick={()=>{if(confirm('Lokale wijzigingen verwijderen?')){D(saved.config);N('')}}}>Annuleren</button><button disabled={!dirty||busy} className="cta" onClick={()=>send('save')}>{dirty?'Alles opslaan':'Opgeslagen'}</button></div></div>
 <div role="status">{notice}</div>
 <fieldset disabled={busy}>
 <label className="mailCheck"><input type="checkbox" checked={draft.live} disabled={!saved.connected&&!draft.live} onChange={e=>set({live:e.target.checked})}/>Automatisch versturen na opslaan</label>
 {tab===0?<div className="mailCols">
 <div className="settings"><label>Kies een e-mail<select value={index} onChange={e=>I(+e.target.value)}>{names.map((n,i)=><option key={i} value={i}>{i+1}. {n}{draft.templates[i].active?'':' · uit'}</option>)}</select></label>
 <div className="dashLine"><label className="mailCheck"><input type="checkbox" checked={t.active} onChange={e=>edit({active:e.target.checked})}/>Actief</label>
 {index>=3&&index<=7?<label className="mailCheck"><input aria-label="Aantal dagen" type="number" min="0" max="365" value={t.days} onChange={e=>edit({days:+e.target.value})}/> dagen {triggers[index]}</label>:<b>{triggers[index]}</b>}</div>
 <p>{index===11?'Laat {antwoord} in dit bericht staan. Je vult het antwoord in bij de boeking.':index>8?'Na het opslaan van deze status krijgt de gast bericht.':index===8?'Alleen naar '+ownerInbox:index===2?'Bij goedkeuring gaan de betaalgegevens naar de gast. Na registratie van de waarborg volgt de definitieve bevestiging.':index===3?'Dit aantal dagen bepaalt ook de betaaldeadline voor de huur. Alleen bij openstaande huur of waarborg.':index>=4?'Alleen bij bevestigde verblijven, vanaf 9 uur Spaanse tijd.':'Bij deze statuswijziging gaat de mail naar de gast.'}</p>
 <label>Onderwerp<input maxLength={150} value={t.subject} onChange={e=>edit({subject:e.target.value})}/></label>
 <label>Bericht<textarea rows={13} ref={input} maxLength={6000} value={t.body} onChange={e=>edit({body:e.target.value})}/></label>
 {dirty&&<div className="util"><button type="button" className="cta" disabled={busy} onClick={()=>send('save')}>{busy?'Bezig…':'Alle wijzigingen opslaan'}</button><span role="status">{notice||'Nog niet opgeslagen'}</span></div>}
 <details><summary>Gegevens invoegen</summary><div className="util">{tokens.filter(k=>k!=='antwoord'||index===11).map(k=><button key={k} onClick={()=>{const el=input.current!,a=el.selectionStart;edit({body:t.body.slice(0,a)+'{'+k+'}'+t.body.slice(el.selectionEnd)});requestAnimationFrame(()=>{el.focus();el.setSelectionRange(a+k.length+2,a+k.length+2)})}}>{'{'+k+'}'}</button>)}</div></details>
 <button className="under" onClick={()=>confirm('Dit sjabloon terugzetten naar de standaardtekst?')&&edit({...initial.templates[index]})}>Standaard herstellen</button></div>
 <div><label>Voorbeeld met<select value={preview} onChange={e=>P(e.target.value)}><option value="">Voorbeeldgast · Lotte</option>{rows.filter((x:any)=>!x.block).map((x:any)=><option key={x.id} value={x.id}>{x.name} · {x.start}</option>)}</select></label>
 {m.missing.length>0&&<p role="status">Niet verzendklaar voor dit voorbeeld. Vul aan: {m.missing.join(', ')}.</p>}
 <iframe title="Voorbeeld e-mail" sandbox="" srcDoc={htmlMail(m)}/>
 <button className="cta" disabled={dirty||!saved.connected} onClick={()=>send('test')}>Test met voorbeeldgast naar eigen inbox</button></div></div>:
 tab===1?<div className="settings"><h2>Gegevens voor je gasten</h2><p>Deze velden worden ingevoegd op de plaats van de variabelen. Gebruik wifi en sleuteloverdracht alleen in de aankomstmail. Deel hier geen persoonlijke wachtwoorden of toegangscodes. Controleer de betaalinstructies voor je de mails inschakelt.</p><div className="dashPair">{Object.keys(labels).map(k=><label key={k}>{labels[k]} · {'{'+k+'}'}<textarea rows={4} maxLength={2000} value={draft.details[k]} onChange={e=>set({details:{...draft.details,[k]:e.target.value}})}/></label>)}</div></div>:
 <div className="settings"><h2>Verzendgeschiedenis</h2><select aria-label="Filter op boeking" value={filter} onChange={e=>F(e.target.value)}><option value="">Laatste 100 berichten</option>{rows.filter((x:any)=>!x.block).map((x:any)=><option key={x.id} value={x.id}>{x.name} · {x.start}</option>)}</select><p>Verzonden betekent dat Brevo het bericht heeft aanvaard. Controleer bij twijfel de afleverstatus in Brevo.</p>
 {!logs.length&&<p>Voor deze selectie zijn er nog geen berichten.</p>}
 {logs.map(log=>{const b=rows.find((x:any)=>x.id===log.booking);return <details key={log.id}><summary>{new Date(log.updated*1000).toLocaleString('nl-BE')} · {b?.name||'Test'} · {names[log.kind]} · <b>{log.state}</b></summary>
 <p>{log.recipient} {log.reason}</p><b>{log.subject}</b><p style={{whiteSpace:'pre-wrap'}}>{log.body}</p>
 {b&&<div className="util"><button onClick={()=>open(b)}>Boeking openen</button><button disabled={dirty||!saved.connected||!saved.config.live||!saved.config.templates[log.kind].active||['Wacht','Bezig'].includes(log.state)} onClick={()=>send('resend',log.id)}>Opnieuw versturen</button></div>}</details>})}</div>}
 </fieldset></div>
}

