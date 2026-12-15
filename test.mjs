import {onRequest as signIn} from './functions/auth.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {onRequest} from './functions/api.js'
const db=new DatabaseSync(':memory:');db.exec(readFileSync('schema.sql','utf8'))
const env={ADMIN_HASH:Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('test'))).toString('hex'),DB:{prepare:q=>({first:()=>db.prepare(q).get(),run:()=>db.prepare(q).run(),bind:(...args)=>({all:()=>({results:db.prepare(q).all(...args)}),run:()=>({meta:db.prepare(q).run(...args)}),first:()=>db.prepare(q).get(...args)}),all:()=>({results:db.prepare(q).all()})})}}
import {sessions} from './sessions.js'
for(const sql of sessions)db.exec(sql)
const login=async data=>signIn({env,request:new Request('https://localhost/auth',{method:'POST',headers:{'content-type':'application/json',cookie:sessionCookie},body:JSON.stringify({username:"casamaelysdelsol@gmail.com",...data})})})
let sessionCookie=''
assert.equal((await login({username:'info@casamaelysdelsol.be',code:'test'})).status,403)
assert.equal((await login({username:'invalid@example.org',code:'test'})).status,403)
assert.equal((await login({code:'bad'})).status,403)
sessionCookie=(await login({code:'test'})).headers.get('set-cookie').split(';')[0]
const call=async(body,adm=false,path='')=>onRequest({env,request:new Request('https://localhost/api'+path,{method:body?'POST':'GET',headers:{cookie:adm?sessionCookie:'','content-type':'application/json'},body:JSON.stringify(body)})})
import {schema,valid} from './maildb.js'
import {initial,renderMail,htmlMail,sample} from './letters.js'
import {tick,planned} from './mailworker.js'
for(const sql of schema)db.exec(sql)
import {contractSchema} from './contracts.js'
for(const sql of contractSchema)db.exec(sql)
db.prepare('INSERT INTO casa_landlord VALUES(1,?)').run(JSON.stringify({name:'Test',address:'Voorbeeldstraat',phone:'Test',email:'beheer@example.org'}))
db.prepare('UPDATE casa_letters SET config=?').run(JSON.stringify({...initial,details:{betaling:'BE00 0000 0000 0000'}}))
const a={action:'request',phone:'+32 470 12 34 56',name:'Test',email:'qa@example.com',msg:'',n:'2',start:'2028-01-15',end:'2028-01-26'}
const get=async()=>await (await call(undefined,true,'?beheer')).json()
const pub=async()=>await (await call()).json()
const post=async(body,adm=true,status=200)=>assert.equal((await call(body,adm)).status,status)
const update=(r,status)=>({...a,id:r.id,action:'update',status,previous:r.info,before:r.status,paid:135,total:450})
assert.equal((await call(undefined,false,'?beheer')).status,403)
await post({...a,n:'6'},false,400)
await post({...a,end:'2028-01-24'},false,400)
for(const phone of [undefined,'','    ','123','ongeldig','000000000','+32 45test456'])await post({...a,phone},false,400)
await post(a,false)
assert.deepEqual(await pub(),[])
let [r]=await get()
assert.equal(JSON.parse(r.info).phone,a.phone)
await post(update(r,'Optie'),false,403)
await post(update(r,'Optie'))
assert.deepEqual(await pub(),[{start:a.start,end:a.end}])
await post(a,false,409)
await post({...a,action:'create',status:'Blok'},true,409)
await post({...a,start:a.end,end:'2028-01-27',action:'create',status:'Blok'})
await post(update(r,'Vast'),true,412)
const current=async()=>(await get()).find(x=>x.id===r.id)
await post(update(await current(),'Vast'))
assert.equal(JSON.parse((await current()).info).paid,135)
await post({...update(await current(),'Vast'),end:'2028-01-28'},true,409)
await post(update(await current(),'Geannuleerd'))
assert.equal((await pub()).length,1)
await post({...update(await current(),'Geannuleerd'),action:'delete'})
await post({...a,action:'create',status:'Vast',email:''})
assert.equal((await pub()).length,2)
console.log('dashboard tests passed')
const website=(body,admin=false)=>call(body,admin,'?website')
const settings={rates:[450,525,700,825],year:2026,clean:90,bond:300,kwh:120,extra:0.5,tel:'+32 123 456 789',email:'qa@example.com',fb:'https://www.facebook.com/example',map:'https://www.google.com/maps/',slides:[61,63,50,14,39],copy:{'|Welcome':'Hallo'},photos:{'|14':61}}
const payload={settings,version:''}
assert.equal((await website()).status,200)
assert.equal((await website(payload)).status,403)
assert.equal((await website(payload,true)).status,200)
assert.equal((await website(payload,true)).status,409)
const published=await (await website()).json()
assert.deepEqual(published.settings,settings)
published.settings.fb='javascript:alert(1)'
assert.equal((await website(published,true)).status,400)
published.settings.fb=settings.fb
published.settings.clean=100
assert.equal((await website(published,true)).status,200)
assert.equal((await (await website()).json()).settings.clean,100)
assert.equal((await pub()).length,2)
console.log('CMS tests passed')
env.DB.batch=async jobs=>jobs.map(j=>j.run())
assert(valid(initial))
const m=(d,admin=true)=>call(d,admin,'?mails')
assert.equal((await m(undefined,false)).status,403)
const config=structuredClone(initial)
config.live=true
const saveCfg={action:'save',config,version:''}
assert.equal((await m(saveCfg)).status,428)
const sent=[]
globalThis.fetch=async (url,opt)=>{sent.push(JSON.parse(opt.body));return Response.json({messageId:'demo'})}
env.BREVO_API_KEY='local-test'
await tick(env)
assert.equal((await m(saveCfg)).status,200)
assert.equal((await m(saveCfg)).status,409)
const request={...a,start:'2031-07-12',end:'2031-07-23'}
await post(request,false)
await tick(env)
await tick(env)
assert.equal(sent.length,2)
const booking=()=>db.prepare("SELECT * FROM bookings WHERE start='2031-07-12'").get()
const advance=(status,paid)=>post({...update(booking(),status),start:request.start,end:request.end,deposit:300,bondState:paid===100?'paid':'open',paid})
await advance('Optie',0)
await tick(env)
assert.equal(sent.length,3)
config.details.betaling='Voorbeeldrekening BE00 0000 0000 0000'
db.prepare('UPDATE casa_letters SET config=?').run(JSON.stringify(config))
await advance('Vast',50)
await tick(env)
assert.equal(sent.length,4)
assert(sent.at(-1).textContent.includes('Wil je de waarborg'))
assert(sent.at(-1).subject.includes('huurovereenkomst'))
const inviteToken=()=>sent.at(-1).textContent.split('/contract#')[1]?.split(/\s/)[0]
const contractCall=(action,token,guest)=>call({action,token,guest},false,'?contract')
const fakeGuest={name:'Lotte Voorbeeld',phone:'+32 470 00 00 00',address:'Voorbeeldstraat 10, 9000 Gent',identity:'DEMO123',place:'Gent',accept:true,ink:[[[0,0],[.2,.2],[.4,.4],[.6,.6],[.8,.8],[1,1]],[[0,1],[1,0]]]}
const firstLink=inviteToken()
assert(sent.at(-1).htmlContent.includes("Contract invullen en ondertekenen"))
assert(firstLink&&sent.at(-1).attachment[0].content.startsWith('JVBER'))
assert.equal((await contractCall('read',firstLink)).status,200)
assert.equal((await contractCall('read',firstLink+'a')).status,410)
assert.equal((await contractCall('sign',firstLink,{...fakeGuest,identity:''})).status,422)
assert.equal((await contractCall('sign',firstLink,{...fakeGuest,ink:[]})).status,422)
assert.equal((await contractCall('sign',firstLink,{...fakeGuest,accept:false})).status,422)
await advance('Vast',100)
await tick(env)
assert.equal(sent.length,5)
assert(!sent.at(-1).subject.includes('definitief'))
const snapshot=await contractCall('sign',firstLink,fakeGuest)
assert.equal(snapshot.status,200)
assert.equal((await contractCall('sign',firstLink,fakeGuest)).status,410)
const filePath='?contract&booking='+booking().id+'&code='+JSON.parse(booking().info).agreement.code
assert.equal((await call(undefined,false,filePath)).status,403)
const stored=await call(undefined,true,filePath)
assert.equal(stored.status,200)
assert.deepEqual(await stored.arrayBuffer(),await snapshot.arrayBuffer())
assert(!booking().info.includes(fakeGuest.identity))
await tick(env)
assert(!JSON.stringify(sent).includes(fakeGuest.identity))
assert(sent.at(-1).subject.includes('definitief bevestigd'))
assert(!sent.at(-1).textContent.includes('Wil je de waarborg'))
assert.deepEqual(planned(config,{...sample,status:'Vast'},'2027-06-12'),[3])
assert.deepEqual(planned(config,{...sample,status:'Vast',paid:1650,bondState:'paid'},'2027-06-12'),[])
assert.deepEqual(planned(config,{...sample,status:'Geannuleerd'},'2027-07-11'),[])
assert(!htmlMail(renderMail(config,0,{...sample,name:'<img onerror=bad>'})).includes('<img onerror'))
await tick(env,new Date('2031-07-24T09:00:00Z'))
await tick(env,new Date('2031-07-24T09:00:00Z'))
assert.equal(sent.length,7)
console.log('Mail tests passed')

await login({logout:true})
assert.equal((await m()).status,403)
console.log('Session tests passed')
sessionCookie=(await login({code:'test'})).headers.get('set-cookie').split(';')[0]
const version=(await (await m()).json()).version
assert.equal((await m({action:'test',version,kind:1})).status,200)
await tick(env)
assert.equal(sent.at(-1).to[0].email,'casamaelysdelsol@gmail.com')
assert(sent.at(-1).subject.startsWith('[TEST]'))
globalThis.fetch=async()=>Response.json({}, {status:401})
assert.equal((await m({action:'test',version,kind:4})).status,200)
await tick(env)
assert.equal(db.prepare('SELECT state FROM casa_outbox WHERE kind=4 AND manual=1').get().state,'Mislukt')
for(let i=0;i<8;i++)assert.equal((await login({code:'bad'})).status,403)
assert.equal((await login({code:'bad'})).status,429)
console.log('Test address, failed delivery and login throttling passed')
db.exec('DELETE FROM casa_limits')
globalThis.fetch=async (url,opt)=>{sent.push(JSON.parse(opt.body));return Response.json({messageId:'demo'})}
sessionCookie=(await login({code:'test'})).headers.get('set-cookie').split(';')[0]
await login({action:'forgot'})
await tick(env)
assert.equal(sent.at(-1).to[0].email,'casamaelysdelsol@gmail.com')
const reset={action:'reset',token:sent.at(-1).textContent.split('#reset=')[1].split('\n')[0],password:crypto.randomUUID()}
assert.equal((await login(reset)).status,200)
assert.equal((await m()).status,403)
assert.equal((await login(reset)).status,410)
assert.equal((await login({code:'test'})).status,403)
assert.equal((await login({code:reset.password})).status,200)
console.log('Recovery tests passed')
import {quote,departure,minimum} from './pricing.js'
const cfg={year:2026,rates:[450,525,700,825]}
assert.equal(departure('2026-12-27'),'2027-01-07')
assert.equal(quote('2026-07-01','2026-07-11',cfg),null)
assert.equal(quote('2026-07-01','2026-07-12',cfg).total,1296.43)
assert.equal(quote('2026-06-24','2026-07-08',cfg).total,1525)
assert.equal(quote('2026-12-27','2027-01-10',cfg).total,900)
assert.equal(quote('2027-02-01','2027-02-15',cfg).reference,true)
assert.equal(quote('2028-01-01','2028-01-15',cfg).total,null)
assert.equal(quote('2026-03-22','2026-04-02',cfg).total,717.86)
console.log('Stay and rate tests passed')
sessionCookie=(await login({code:reset.password})).headers.get('set-cookie').split(';')[0]
const answer={action:'answer',revision:booking().info,id:booking().id,answer:'Ja, dat kan. <test>',version,once:crypto.randomUUID()}
assert.equal((await m(answer,false)).status,403)
assert.equal((await m(answer)).status,200)
assert.equal((await m(answer)).status,409)
const worker=(await import('./mailworker.js')).default
const invoke=()=>worker.fetch(new Request('https://mail.internal/send',{method:'POST'}),env)
await Promise.all([invoke(),invoke()])
assert.equal(sent.filter(x=>x.textContent.includes('Ja, dat kan.')).length,1)
assert(sent.at(-1).htmlContent.includes('&lt;test&gt;'))
await advance('Geannuleerd',100)
await invoke()
assert(sent.at(-1).subject.includes('Annulering'))
const wait=[]
const data={...a,start:'2035-02-01',end:'2035-02-15'}
const liveCall=await onRequest({request:new Request('https://localhost/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}),env:{...env,MAILER:{fetch:invoke}},waitUntil:p=>wait.push(p)})
assert.equal(liveCall.status,200)
assert.equal(wait.length,1)
await Promise.all(wait)
assert(sent.some(x=>x.textContent.includes('01/02/2035')&&x.to[0].email===a.email))
assert(sent.some(x=>x.to[0].email==='casamaelysdelsol@gmail.com'&&x.subject.includes('Nieuwe aanvraag')&&x.textContent.includes(a.phone)))
assert(sent.some(x=>x.to[0].email===a.email&&x.replyTo?.email==='casamaelysdelsol@gmail.com'&&x.sender.email==='info@casamaelysdelsol.be'))
console.log('Direct delivery, cancellation and reply tests passed')
import {schedule,scheduleTable,heartbeatTable} from './scheduler.js'
import {onRequest as runSchedule} from './functions/mail-run.js'
db.exec(scheduleTable);db.exec(heartbeatTable)
let replay
globalThis.fetch=async (url,options)=>{
 if(!url.endsWith('/mail-run'))throw Error()
 replay=new Request(url,options)
 return runSchedule({request:replay,env})
}
await schedule(env)
assert.equal((await runSchedule({request:replay,env})).status,403)
console.log('Scheduled delivery test passed')
import {halves} from './pricing.js'
const left={start:'2037-01-01',end:'2037-01-12'},right={start:left.end,end:'2037-01-23'}
assert.equal(halves([left],left.end).right,'free')
assert.equal(halves([right],right.start).left,'free')
assert(halves([left,right],left.end).split)
assert.equal(halves([left],right.start,right.start,right.end).right,'selected')
assert.equal(halves([right],left.end,left.start,left.end).left,'selected')
const example=renderMail(config,2,sample)
assert(example.body.includes('650,00')&&example.body.includes('300,00'))
for(let i=0;i<12;i++){
 const h=htmlMail(renderMail(config,i,sample))
 assert(!h.includes('.webp'))
 assert(h.indexOf('casa-mail-v2.png')>0)
 assert(!h.includes('terras-mail')||h.indexOf('terras-mail')>h.indexOf('</h1>'))
}
console.log('Mail layout, deposit and changeover tests passed')
assert(renderMail(config,0,{...sample,id:'abcde123-4567-4321-8222-123456789123'}).subject.endsWith('CMS-ABCDE1234567'))
globalThis.fetch=async (url,opt)=>{sent.push(JSON.parse(opt.body));return Response.json({messageId:'demo'})}
const username='giannis@marleo.tech'
db.exec('DELETE FROM casa_limits')
sessionCookie=(await login({code:reset.password})).headers.get('set-cookie').split(';')[0]
assert.equal((await login({username,code:'test'})).status,403)
await login({username,action:'forgot'})
await tick(env)
assert.equal(sent.at(-1).to[0].email,username)
const second={action:'reset',token:sent.at(-1).textContent.split('#reset=')[1].split('\n')[0],password:crypto.randomUUID()}
assert.equal((await login({action:'checkReset',token:second.token})).status,200)
assert.equal((await login({...second,password:'short'})).status,400)
assert.equal((await login(second)).status,200)
assert.equal((await login(second)).status,410)
assert.equal((await m()).status,200)
assert.equal((await login({username,code:reset.password})).status,403)
assert.equal((await login({code:second.password})).status,403)
assert.equal((await login({username,code:second.password})).status,200)
console.log('Separate accounts and recovery passed')
assert.equal((await login({action:'checkReset',token:second.token})).status,410)
assert(renderMail(config,2,sample,'2027-07-10').body.includes('samen met de huur'))
assert(renderMail(config,2,sample,'2027-05-10').body.includes('12/06/2027'))
assert(!renderMail(config,2,{...sample,paid:1650,bondState:'paid'}).body.includes('Voorbeeldrekening'))
assert.deepEqual(planned(config,{...sample,status:'Vast',paid:1650},'2027-06-12'),[3])
import {estimate} from './pricing.js'
assert.equal(estimate('2027-07-01','2027-07-29').deposit,300)
assert.equal(estimate('2027-07-01','2027-07-30').deposit,500)
assert.equal(estimate('2027-07-01','2027-07-15').total,1650)
const long={...a,start:'2038-07-01',end:'2038-07-30'}
await post(long,false)
const recent=()=>db.prepare("SELECT * FROM bookings WHERE start='2038-07-01'").get()
assert.equal(JSON.parse(recent().info).deposit,500)
assert.equal(JSON.parse(recent().info).total,3417.86)
const changeLong=(status,total)=>post({...update(recent(),status),start:long.start,end:long.end,total,deposit:300,paid:0})
await tick(env)
await changeLong('Vast',3200)
await tick(env)
assert.equal(JSON.parse(recent().info).deposit,500)
assert(sent.at(-1).textContent.includes('500,00')&&sent.at(-1).textContent.includes('200,00')&&sent.at(-1).textContent.includes('Voorbeeldrekening'))
assert(!sent.at(-1).bcc)
const after=sent.length
await changeLong('Vast',3200);await tick(env);assert.equal(sent.length,after)
await changeLong('Vast',3100);await tick(env);assert.equal(sent.length,after+1)
await changeLong('Geannuleerd',3100);await tick(env);assert(sent.at(-1).subject.includes('Annulering'))
assert(!(await pub()).some(r=>r.start===long.start))
await changeLong('Vast',3100);await tick(env);assert(sent.at(-1).subject.includes('huurovereenkomst'))
console.log('28/29 nights, override, revised email, cancellation and reconfirmation passed')
const billNow=(changes,day)=>renderMail(config,2,{...sample,...changes},day).body.replace(/[\s.]/g,'')
assert(billNow({},'2027-06-11').includes('overschrijving:€300,00(waarborg)'))
assert(billNow({deposit:500},'2027-06-11').includes('overschrijving:€500,00(waarborg)'))
assert(billNow({paid:150},'2027-06-12').includes('overschrijving:€1800,00(waarborg'))
assert(billNow({bondState:'paid'},'2027-06-13').includes('overschrijving:€1650,00(resterendehuur)'))
assert(!billNow({bondState:'paid',paid:1650},'2027-06-13').includes('Bedragvoordezeoverschrijving'))
const friendly=renderMail({...config,details:{betaling:'IBAN: test\nVermeld bij je overschrijving het boekingsnummer uit het onderwerp van deze mail.'}},2,{...sample,id:'abcdef123456'},'2027-05-01')
assert(!/betaal|betalen|direct/i.test(friendly.subject))
assert(friendly.body.includes('Mededeling: CMS-ABCDEF123456'))
assert(!friendly.missing.length)
import {income} from './income.js'
const stay={start:'2027-07-26',end:'2027-08-09',status:'Vast',total:1650,paid:150,deposit:300,bondState:'paid'}
const ledger=[stay,{...stay,status:'Geannuleerd'},{...stay,status:'Optie'},{...stay,status:'Nieuw'},{...stay,block:true},{...stay,start:'2027-08-11',end:'2027-08-27',paid:1650},{...stay,start:'2028-07-12',end:'2028-07-26',paid:0,bondState:'open'}]
const july=income(ledger,'2027','07')
assert.deepEqual([july.booked,july.paid,july.open,july.held,july.count('Deels betaald'),july.nights],[1650,150,1500,300,1,14])
assert.equal(income(ledger,'2027').booked,3300)
assert.equal(income(ledger,'2028').pending,300)
assert.equal(income(ledger).count('Onbetaald'),1)
assert.equal(income(ledger,'2027','08').count('Betaald'),1)
assert.equal(income(ledger,'2027','04').booked,0)
console.log('Income, deposits and monthly filters passed')
const privateStay={...a,action:'create',stayType:'own',status:'Vast',start:'2040-01-01',end:'2040-01-04',total:999}
const beforeOwn=sent.length
await post(privateStay);await tick(env)
const personal=db.prepare("SELECT * FROM bookings WHERE start='2040-01-01'").get()
assert.equal(personal.status,'Blok')
assert.equal(JSON.parse(personal.info).email,'')
assert.equal(JSON.parse(personal.info).total,null)
assert((await pub()).some(r=>r.start===privateStay.start))
await post({...privateStay,id:personal.id,action:'update',status:'Geannuleerd',before:'Blok',previous:personal.info});await tick(env)
assert.equal(sent.length,beforeOwn)
assert(!(await pub()).some(r=>r.start===privateStay.start))
const friends={...privateStay,stayType:'friends',end:'2040-02-05',total:450}
await post(friends);await tick(env)
const friendsRow=()=>db.prepare("SELECT * FROM bookings WHERE start='2040-01-01' AND status='Vast'").get()
assert.equal(JSON.parse(friendsRow().info).deposit,0)
assert(sent.at(-1).subject.includes('huurovereenkomst'))
assert(sent.at(-1).textContent.includes('geen waarborg'))
assert(!sent.at(-1).textContent.includes('waarborg van'))
assert.deepEqual(planned(config,{...friends,paid:450,deposit:0},'2039-12-02'),[])
await post({...friends,action:'update',id:friendsRow().id,before:'Vast',previous:friendsRow().info,waiveBond:false})
assert.equal(JSON.parse(friendsRow().info).deposit,500)
await post({...a,stayType:'friends',waiveBond:true,start:'2041-01-02',end:'2041-01-20'},false)
assert.equal(JSON.parse(db.prepare("SELECT info FROM bookings WHERE start='2041-01-02'").get().info).deposit,300)
console.log('Private stay, friends, optional deposit and public form isolation passed')
