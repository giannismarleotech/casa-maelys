const $=s=>document.querySelector(s),form=$('form'),notice=$('#notice'),token=location.hash.slice(1)
history.replaceState(null,'','/contract')
const request=(action,guest)=>fetch('/api?contract',{method:'POST',headers:{'Content-Type':'application/json','X-Sign':action==='sign'?'1':'0'},body:JSON.stringify({token,action,guest}),signal:AbortSignal.timeout(25000)})
const money=n=>n.toLocaleString('nl-BE',{style:'currency',currency:'EUR'}),date=d=>d.split('-').reverse().join('/')
const canvas=$('canvas'),pen=canvas.getContext('2d')
let ink=[],pointer=null,count=0,doc
function draw(e){
 if(pointer!==e.pointerId||count>=3000)return
 const b=canvas.getBoundingClientRect(),clip=x=>Math.round(Math.min(1,Math.max(0,x))*10000)/10000
 const x=clip((e.clientX-b.left)/b.width),y=clip((e.clientY-b.top)/b.height)
 ink.at(-1).push([x,y]);count++
 pen.lineTo(x*1200,y*480);pen.stroke()
}
canvas.onpointerdown=e=>{
 if(pointer!=null||ink.length>=60||count>=3000)return
 pointer=e.pointerId;canvas.setPointerCapture(pointer);ink.push([])
 pen.beginPath();pen.lineCap='round';pen.lineJoin='round';pen.strokeStyle='#153f42';pen.lineWidth=5;draw(e)
}
canvas.onpointermove=draw
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{pointer=null}
$('#clear').onclick=()=>{pen.clearRect(0,0,1200,480);count=0;ink=[]}
const invalid='Deze link is verlopen, vervangen of al gebruikt. Vraag de verhuurder zo nodig om een nieuwe link.'
async function init(){
 const r=await request('read')
 if(!r.ok)throw Error()
 doc=await r.json()
 const preview=await request('preview')
 if(!preview.ok)throw Error()
 $('#preview').href=URL.createObjectURL(await preview.blob())
 $('#summary').textContent=[doc.ref+' · '+doc.email,date(doc.start)+' tot '+date(doc.end)+' · '+doc.n+' gast(en)','Huur '+money(doc.total)+' · Voorschot / waarborg '+money(doc.deposit),'Eindschoonmaak ter plaatse '+money(doc.clean)].join('\n')
 $('#terms').textContent=doc.terms.map(([h,s])=>h+'\n'+s).join('\n\n')
 form.elements.namedItem('name').value=doc.name
 form.elements.namedItem('phone').value=doc.phone||''
 notice.textContent='';form.hidden=false
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(count<6){notice.textContent='Plaats eerst je handtekening in het vak.';return}
 const btn=$('button[type=submit]')
 btn.disabled=true;notice.textContent='Je overeenkomst wordt opgeslagen…'
 try{
 const r=await request('sign',{...Object.fromEntries(new FormData(form)),ink,accept:form.elements.accept.checked})
 if(!r.ok){notice.textContent=r.status===422?'Controleer je volledige naam, adres, telefoonnummer, documentnummer en handtekening. Gebruik Latijnse letters.':r.status===409||r.status===410?invalid:'Opslaan is mislukt. Probeer opnieuw.';return}
 const link=$('#copy')
 link.href=URL.createObjectURL(await r.blob());link.download='Contract-'+doc.ref+'.pdf'
 $('#result').textContent=doc.deposit?'Je overeenkomst is opgeslagen. Zodra ook de waarborg ontvangen is, krijg je de definitieve bevestiging.':'Je overeenkomst is opgeslagen. De waarborg is vrijgesteld.'
 form.reset();form.hidden=true;$('#done').hidden=false;notice.textContent='';window.scrollTo(0,0)
 }catch{notice.textContent='Geen verbinding. Controleer bij de verhuurder of je contract is ontvangen.'}finally{btn.disabled=false}
}
init().catch(()=>{notice.textContent=invalid})
