export async function onRequest({request:req,env}){
const db=()=>env.DB
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
async function admin(){
 const token=req.headers.get('authorization')||''
 if(!token||!env.ADMIN_HASH)return false
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===env.ADMIN_HASH
}

const occupied="status IN ('Vast','Optie','Blok')"
if(req.method==='GET'){
 if(new URL(req.url).searchParams.has('beheer')){
 if(!await admin())return reply([],403)
 return reply((await db().prepare('SELECT * FROM bookings ORDER BY created DESC').all()).results)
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
const status=guest?'Nieuw':data.status
if(!['Nieuw','Vast','Optie','Blok','Afgewezen','Geannuleerd'].includes(status))return reply(false,400)
const clean=(s,max)=>typeof s==='string'?s.trim().slice(0,max):''
const block=!guest&&(status==='Blok'||(data.block===true&&status==='Geannuleerd'))
const name=block?'Privé geblokkeerd':clean(data.name,100),email=block?'':clean(data.email,200),n=block?'':data.n
if(!block&&(!name||!['1','2','3','4'].includes(n)||(guest&&!email)||(email&&!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email))))return reply(false,400)
const info={name,email,n,msg:clean(data.msg,800),revision:crypto.randomUUID()}
if(!guest){
 const amount=x=>x===''||x==null?null:typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1000000?Math.round(x*100)/100:NaN
 const total=amount(data.total),paid=amount(data.paid)
 if(Number.isNaN(total)||Number.isNaN(paid)||(total!==null&&paid>total))return reply(false,400)
 Object.assign(info,{block,phone:clean(data.phone,40),note:clean(data.note,1500),total,paid})
}
const check=guest||['Vast','Optie','Blok'].includes(status)
const key=editing?id:crypto.randomUUID()
const guard=check?" AND NOT EXISTS (SELECT 1 FROM bookings WHERE "+occupied+" AND start<? AND end>? AND id<>?)":""
const args=check?[end,start,key]:[]
const json=JSON.stringify(info)
const result=editing?
 await db().prepare('UPDATE bookings SET start=?,end=?,status=?,info=? WHERE id=? AND info=? AND status=?'+guard).bind(start,end,status,json,key,old.info,old.status,...args).run():
 await db().prepare('INSERT INTO bookings(id,start,end,info,status,created) SELECT ?,?,?,?,?,? WHERE 1=1'+guard).bind(key,start,end,json,status,new Date().toISOString(),...args).run()
return reply(true,result.meta.changes?200:409)
}
