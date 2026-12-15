import {verifiedDocument,base64,signingLink} from './contracts.js'
import {contractPDF} from './contract-pdf.js'
import {sendReset} from './recovery.js'
import {sender,ownerInbox,renderMail,htmlMail,sample} from './letters.js'
import {eligible,getConfig,unpack} from './maildb.js'
export function planned(config,b,today){
 if(!config.live||b.status!=='Vast')return []
 return [3,4,5,6,7].filter(k=>{
 const t=config.templates[k]
 const days=(Date.parse(k<6?b.start:b.end)-Date.parse(today))/86400000
 return t.active&&eligible(k,b)&&days===(k===7?-t.days:t.days)&&(k!==6||b.start<=today)
 })
}
export async function tick(env,now=new Date(),instant=false){
 const db=env.DB
 env={DB:db,ADMIN_HASH:env.ADMIN_HASH,BREVO_API_KEY:env.BREVO_API_KEY?.trim().replace(/^["']|["']$/g,'').trim()}
 await db.prepare('UPDATE casa_letters SET heartbeat=unixepoch(),connected=? WHERE id=1').bind(env.BREVO_API_KEY?1:0).run()
 if(!env.BREVO_API_KEY)return
 await sendReset(env).catch(()=>console.error("Herstelmail mislukt"))
 const {config}=await getConfig(db)
 const clock={timeZone:'Europe/Madrid'}
 const today=now.toLocaleDateString('sv-SE',clock)
 const hour=Number(now.toLocaleTimeString('nl-BE',{...clock,hour:'2-digit',hourCycle:'h23'}))
 await db.prepare("UPDATE casa_outbox SET state='Onzeker',reason='Controleer Brevo voor je opnieuw verstuurt.' WHERE state='Bezig' AND updated<unixepoch()-900").run()
 if(!instant&&config.live&&hour>=9&&hour<21){
 const rows=await db.prepare("SELECT * FROM bookings WHERE status='Vast' AND end>=date(?,'-365 days') AND start<=date(?,'+365 days')").bind(today,today).all()
 const jobs=[]
 for(const row of rows.results)for(const k of planned(config,unpack(row),today)){
 if(k===3&&await db.prepare("SELECT 1 FROM casa_outbox WHERE booking=? AND kind=2 AND (state IN ('Wacht','Bezig') OR (state='Verzonden' AND updated>unixepoch()-86400))").bind(row.id).first())continue
 const id=row.id+':'+k+':'+(k<6?row.start:row.end)
 jobs.push(db.prepare("INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated) VALUES(?,?,?,'Wacht',unixepoch(),unixepoch())").bind(id,row.id,k))
 }
 if(jobs.length)await db.batch(jobs)
 }
 const jobs=await db.prepare("SELECT * FROM casa_outbox WHERE state='Wacht' ORDER BY created LIMIT 10").all()
 for(const job of jobs.results){
 const claim=await db.prepare("UPDATE casa_outbox SET state='Bezig',updated=unixepoch() WHERE id=? AND state='Wacht'").bind(job.id).run()
 if(!claim.meta.changes)continue
 const k=job.kind,test=!job.booking
 let recipient=null,subject=null,body=null
 const done=(status,reason='')=>db.prepare('UPDATE casa_outbox SET state=?,updated=unixepoch(),reason=?,recipient=?,subject=?,body=? WHERE id=?').bind(status,reason,recipient,subject,k===5&&body?'Aankomstmail met persoonlijke verblijfgegevens. Bekijk de inhoud bij de sjablonen.':body,job.id).run()
 const current=(await getConfig(db)).config
 const row=test?null:await db.prepare('SELECT * FROM bookings WHERE id=?').bind(job.booking).first()
 const b=test?sample:row&&unpack(row)
 if(!test&&(!current.live||!current.templates[k].active||!eligible(k,b)||(!job.manual&&k>=3&&k<=7&&!planned(current,b,today).includes(k)))){
 await done('Overgeslagen','Status of planning gewijzigd, betaling ontbreekt of mail staat uit.');continue}
 if(Date.now()/1000-job.created>86400){await done('Overgeslagen','Ouder dan 24 uur. Controleer handmatig.');continue}
 recipient=(test||k===8)?ownerInbox:b.email
 if(!test&&k===11&&recipient!==job.recipient){await done('Overgeslagen','Ontvanger gewijzigd.');continue}
 if(k===2&&!test&&!job.manual&&await db.prepare("SELECT 1 FROM casa_outbox WHERE booking=? AND kind=2 AND manual=0 AND rowid>(SELECT rowid FROM casa_outbox WHERE id=?)").bind(job.booking,job.id).first()){await done('Overgeslagen','Er is een nieuwere bevestiging.');continue}
 const m=k===11&&!test?{subject:job.subject,body:job.body,missing:[]}:renderMail(test&&k===5?{...current,details:{...current.details,wifi:'Voorbeeldnetwerk',sleutels:'Voorbeeld voor de sleuteloverdracht'}}:current,k,b,today)
 if(!recipient||!/^\S+@\S+\.\S+$/.test(recipient)){await done('Onvolledig','E-mailadres ontbreekt.');continue}
 if(!test&&m.missing.length){await done('Onvolledig','Vul in: '+m.missing.join(', '));continue}
 if(k===0&&!job.manual){
 const sent=await db.prepare("SELECT count(*) n FROM casa_outbox WHERE kind=0 AND state='Verzonden' AND updated>unixepoch()-3600 AND lower(recipient)=lower(?)").bind(recipient).first()
 if(sent.n>=3){await done('Overgeslagen','Te veel aanvragen binnen één uur.');continue}
 }
 subject=(test?'[TEST] ':'')+m.subject;body=m.body
 try{
 const invitation=!test&&k===2&&b.agreement&&!b.signedAt
 const contractLink=invitation?await signingLink(env,b):null
 const textContent=invitation&&body.includes('Deel de link niet.')?body.replace('Deel de link niet.',()=> 'Deel de link niet. De link is 14 dagen geldig.\n\n'+contractLink+'\n\n'):invitation?body+'\n\nPersoonlijke link · 14 dagen geldig\n\n'+contractLink:body
 let attachment=invitation?[{name:'Casa-Maelys-'+b.agreement.ref+'.pdf',content:base64(contractPDF(b.agreement))}]:undefined
 const signedCopy=!test&&k===2&&b.agreement&&b.signedAt
 if(signedCopy){
 if(recipient!==b.agreement.email){await done('Mislukt','Controleer de ondertekenaar en het e-mailadres.');continue}
 const bytes=await verifiedDocument(db,b.id,b.agreement.code)
 if(!bytes){await done('Mislukt','Ondertekend document ontbreekt.');continue}
 attachment=[{name:'Casa-Maelys-'+b.agreement.ref+'-ondertekend.pdf',content:base64(bytes)}]
 }
 const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Casa Maëlys del Sol',email:sender},to:[{email:recipient}],replyTo:{email:ownerInbox},...(!signedCopy&&!invitation&&!test&&k!==0&&k!==8&&recipient.toLowerCase()!==ownerInbox?{bcc:[{email:ownerInbox}]}:{}),subject,attachment,textContent,htmlContent:htmlMail({kind:k,subject,body:textContent,contractLink})}),signal:AbortSignal.timeout(12000)})
 if(r.ok)await done('Verzonden','Door Brevo aanvaard')
 else {
 const error=await r.json().catch(()=>({}))
 const message=String(error?.message||'')
 const reason=/unrecogni[sz]ed ip|ip address|authori[sz]ed ip/i.test(message)?'Brevo blokkeert het uitgaande IP-adres.':/key not found|invalid api key|api key not found/i.test(message)?'Brevo herkent de API-sleutel niet.':/permission|scope/i.test(message)?'Onvoldoende verzendrechten.':/sender/i.test(message)?'Controleer de afzender.':r.status===401?'Authenticatie geweigerd. Controleer de API-sleutel.':'Controleer het Brevo-account.'
 await done('Mislukt','Brevo HTTP '+r.status+' · '+reason)
 }
 }catch{await done('Onzeker','Controleer de verzendstatus bij Brevo.')}
 }
}
export default {async fetch(req,env){
 if(req.method!=='POST'||new URL(req.url).hostname!=='mail.internal')return new Response(null,{status:404})
 await tick(env,new Date(),true)
 return new Response(null,{status:204})
},async scheduled(event,env,ctx){ctx.waitUntil(tick(env))}}
