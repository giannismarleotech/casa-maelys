import {contracts,planAgreement} from '../contracts.js'
import {validPhone} from '../phone.js'
import {dispatch} from '../dispatch.js'
import {minStay,validMinimum,duration,estimate,standardRates} from '../pricing.js'
import {session,active} from '../sessions.js'
import {mailApi} from '../maildb.js'
export async function onRequest(ctx){
const {request:req,env}=ctx
const db=()=>env.DB
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
if(new URL(req.url).searchParams.has('session'))return session(req,env,reply)
const admin=()=>active(req,env)
if(new URL(req.url).searchParams.has('contract')){
 try{const signing=req.method==='POST'&&req.headers.get('X-Sign')==='1';const response=await contracts(ctx,admin,reply)
 if(signing&&response.ok)dispatch(ctx)
 return response}catch{return reply(false,400)}
}
if(new URL(req.url).searchParams.has('mails')){
 if(!await admin())return reply(false,403)
 const res=await mailApi(db(),req,reply)
 if(req.method==='POST'&&res.ok)dispatch(ctx)
 return res
}
const query=new URL(req.url).searchParams
if(query.has('beeld')){
 if(req.method==='GET'){
  const id=Number(query.get('beeld'))
  if(!Number.isSafeInteger(id)||id<1000)return reply(false,404)
  const site=await db().prepare("SELECT settings FROM casa_site WHERE id=1").first()
  const live=site&&JSON.parse(site.settings).album?.some(x=>x.id===id)
  if(!live&&!await admin())return reply(false,404)
  const row=await db().prepare("SELECT jpg FROM casa_images WHERE id=?").bind(id).first()
  return row?new Response(new Uint8Array(row.jpg),{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':live?'public, max-age=3600':'private, no-store'}}):reply(false,404)
 }
 if(req.method!=='POST'||req.headers.get('X-Casa')!=='photo'||!await admin())return reply(false,403)
 const bytes=new Uint8Array(await req.arrayBuffer())
 if(bytes.length>950000||bytes.length<32||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)return reply(false,400)
 await db().prepare("CREATE TABLE IF NOT EXISTS casa_images(id INTEGER PRIMARY KEY,jpg BLOB,created INTEGER)").run()
 const id=parseInt(crypto.randomUUID().replaceAll('-','').slice(0,12),16)+1000
 await db().prepare("INSERT INTO casa_images VALUES(?,?,?)").bind(id,bytes.buffer,Date.now()).run()
 return reply({id})
}
if(query.has('website')){
 const empty={version:'',settings:{}}
 if(req.method==='GET'){
 const exists=await db().prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='casa_site'").first()
 if(!exists)return reply(empty)
 const row=await db().prepare('SELECT version,settings FROM casa_site WHERE id=1').first()
 return reply(row?{version:row.version,settings:JSON.parse(row.settings)}:empty)
 }
 if(req.method!=='POST'||!await admin()||req.headers.get('content-type')!=='application/json')return reply(false,403)
 const body=await req.json().catch(()=>null),s=body?.settings
 const amount=x=>Number.isFinite(x)&&x>=0&&x<=1000000&&Math.abs(x*100-Math.round(x*100))<1e-6
 const link=(x,re)=>typeof x==='string'&&x.length<1000&&re.test(x)
 const album=s?.album??[]
 if(!Array.isArray(album)||album.length>80||!album.every(x=>x&&Number.isSafeInteger(x.id)&&x.id>=1000&&typeof x.title==='string'&&x.title.trim()&&x.title.length<=100&&['Binnen','Buiten','Omgeving'].includes(x.group)))return reply(false,400)
 if(album.length){
 const check=await db().prepare("SELECT count(*) AS n FROM casa_images WHERE id IN ("+album.map(()=>'?').join(',')+")").bind(...album.map(x=>x.id)).first()
 if(check.n!==album.length)return reply(false,400)
 }
 const pic=n=>album.some(x=>x.id===n)||[3,4,6,7,8,9,10,11,13,14,19,20,24,26,30,36,37,39,40,42,43,44,46,48,49,50,51,52,58,59,61,63,67].includes(n)
 const dict=(o,fn)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(fn)
 if(!s||(s.minNights!==undefined&&!validMinimum(s.minNights))||typeof body.version!=='string'||!Number.isInteger(s.year)||s.year<2025||s.year>2100||!Array.isArray(s.rates)||s.rates.length!==4||!s.rates.every(x=>amount(x)&&x>0)||![s.clean,s.bond,s.longBond??500,s.extra,s.kwh].every(amount)||
 !link(s.tel,/^\+[0-9 ]{7,22}$/)||!link(s.email,/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/)||
 !link(s.fb,/^https:\/\/(www\.)?facebook\.com\//)||!link(s.map,/^https:\/\/((www\.|maps\.)?google\.(com|be|es)|maps\.app\.goo\.gl)\//)||
 !Array.isArray(s.slides)||s.slides.length!==5||!s.slides.every(pic)||!dict(s.photos,([k,v])=>/^\w*\|\d+$/.test(k)&&pic(v))||
 !dict(s.copy,([k,v])=>k.includes('|')&&typeof v==='string'&&v.trim()&&v.length<=5000)||JSON.stringify(s).length>180000)return reply(false,400)
 const version=crypto.randomUUID()
 await db().prepare('CREATE TABLE IF NOT EXISTS casa_site (id INTEGER PRIMARY KEY, version TEXT, settings TEXT)').run()
 const q=body.version?'UPDATE casa_site SET version=?,settings=? WHERE id=1 AND version=?':'INSERT OR IGNORE INTO casa_site(id,version,settings) VALUES(1,?,?)'
 const result=await db().prepare(q).bind(version,JSON.stringify(s),...(body.version?[body.version]:[])).run()
 return result.meta.changes?reply({version}):reply(false,409)
}
const occupied="status IN ('Vast','Optie','Blok')"
if(req.method==='GET'){
 if(new URL(req.url).searchParams.has('beheer')){
 if(!await admin())return reply([],403)
 const rows=(await db().prepare('SELECT * FROM bookings ORDER BY created DESC').all()).results
 const docs=(await db().prepare('SELECT booking,code,signed FROM casa_contracts ORDER BY rowid DESC').all()).results
 const byId=new Map(rows.map(row=>[row.id,{...row,documents:[]}]))
 for(const {booking,code,signed} of docs)byId.get(booking)?.documents.push({code,signed})
 return reply([...byId.values()])
 }
 return reply((await db().prepare("SELECT start,end FROM bookings WHERE "+occupied+" ORDER BY start").all()).results)
}
if(req.method!=='POST')return reply(false,405)
if(req.headers.get('content-type')!=='application/json'||req.headers.get('sec-fetch-site')==='cross-site')return reply(false,403)
const data=await req.json().catch(()=>null)
if(!data||typeof data!=='object')return reply(false,400)
const {action,id,start,end}=data
const guest=action==='request'
if(!guest&&!await admin())return reply(false,403)
if(!['request','create','update','delete'].includes(action))return reply(false,400)
const editing=action==='update'||action==='delete'
let old=null
if(editing){
 if(typeof id!=='string')return reply(false,400)
 old=await db().prepare('SELECT * FROM bookings WHERE id=?').bind(id).first()
 if(!old||old.info!==data.previous||old.status!==data.before)return reply(false,412)
 if(action==='delete'){
 if(!['Geannuleerd','Afgewezen'].includes(old.status)&&old.end>=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}))return reply(false,409)
 const x=await db().prepare('DELETE FROM bookings WHERE id=? AND info=? AND status=?').bind(id,old.info,old.status).run()
 return reply(true,x.meta.changes?200:412)
 }
}
const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
if(!valid(start)||!valid(end)||start>=end||(guest&&start<today))return reply(false,400)
const previous=old?JSON.parse(old.info):{}
const stayType=guest?'guest':data.stayType??previous.stayType??'guest'
if(!['guest','friends','own'].includes(stayType))return reply(false,400)
const own=stayType==='own'
if(old&&own!==(previous.stayType==='own'))return reply(false,400)
const waived=stayType==='friends'&&(data.waiveBond??previous.waiveBond??true)===true
if(waived&&['paid','returned'].includes(previous.bondState))return reply(false,400)
const status=guest?'Nieuw':own&&data.status!=='Geannuleerd'?'Blok':data.status
if(!['Nieuw','Vast','Optie','Blok','Afgewezen','Geannuleerd'].includes(status))return reply(false,400)
const clean=(s,max)=>typeof s==='string'?s.trim().slice(0,max):''
const block=!guest&&(own||status==='Blok'||(data.block===true&&status==='Geannuleerd'))
const name=own?'Eigen verblijf':block?'Privé geblokkeerd':clean(data.name,100),email=block?'':clean(data.email,200),n=block?'':data.n
if(!block&&(!name||!['1','2','3','4'].includes(n)||(guest&&!email)||(email&&!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email))))return reply(false,400)
if(guest&&!validPhone(data.phone))return reply(false,400)
const info={name,email,n,stayType,waiveBond:waived,phone:block?'':clean(data.phone,40),msg:block?'':clean(data.msg,800),revision:crypto.randomUUID()}
let cost=null
if(!block){
 const exists=await db().prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='casa_site'").first()
 const site=exists&&await db().prepare('SELECT settings FROM casa_site WHERE id=1').first()
 const settings=site?JSON.parse(site.settings):standardRates
 if(guest&&duration(start,end)<minStay(settings))return reply({minNights:minStay(settings)},422)
 cost=estimate(start,end,settings)
 if(!cost)return reply(false,400)
 info.deposit=cost.deposit
 info.clean=settings.clean;info.extra=settings.extra;info.kwh=settings.kwh
 if(guest){info.total=cost.total;info.autoPrice=true}
}
if(!guest){
 const amount=x=>x===''||x==null?null:typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1000000?Math.round(x*100)/100:NaN
 const total=block?null:amount(data.total),paid=block?null:amount(data.paid)
 const locked=old?.status==='Vast'&&start===old.start&&end===old.end?JSON.parse(old.info):null
 const deposit=block?null:waived?0:locked?.waiveBond?cost.deposit:locked?.deposit??cost.deposit
 if(locked?.clean!=null)info.clean=locked.clean
 if(!block&&status==='Vast'&&email&&total==null)return reply(false,400)
 if(!block&&data.autoPrice===true&&total!==cost.total)return reply(false,412)
 info.autoPrice=!block&&data.autoPrice===true
 if(Number.isNaN(deposit)||Number.isNaN(total)||Number.isNaN(paid)||(total!==null&&paid>total))return reply(false,400)
 Object.assign(info,{block,note:clean(data.note,1500),total,paid,deposit,bondState:waived?'waived':block?'open':['paid','returned'].includes(data.bondState)?data.bondState:'open'})
}
const check=guest||['Vast','Optie','Blok'].includes(status)
const key=editing?id:crypto.randomUUID()
const guard=check?" AND NOT EXISTS (SELECT 1 FROM bookings WHERE "+occupied+" AND start<? AND end>? AND id<>?)":""
if(!guest){
 try{await planAgreement(db(),old,info,start,end,status,key,data.issueContract===true,data.externalContract)}catch{return reply(false,422)}
}
const args=check?[end,start,key]:[]
const json=JSON.stringify(info)
const result=editing?
 await db().prepare('UPDATE bookings SET start=?,end=?,status=?,info=? WHERE id=? AND info=? AND status=?'+guard).bind(start,end,status,json,key,old.info,old.status,...args).run():
 await db().prepare('INSERT INTO bookings(id,start,end,info,status,created) SELECT ?,?,?,?,?,? WHERE 1=1'+guard).bind(key,start,end,json,status,new Date().toISOString(),...args).run()
if(result.meta.changes)dispatch(ctx)
return reply(true,result.meta.changes?200:409)
}


