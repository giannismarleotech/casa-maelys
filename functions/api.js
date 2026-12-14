export async function onRequest({request:req,env}){
const db=()=>env.DB
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
async function admin(){
 const token=req.headers.get('authorization')||''
 if(!token||!env.ADMIN_HASH)return false
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===env.ADMIN_HASH
}
if(req.method==='GET'){
 if(new URL(req.url).searchParams.has('beheer')){
 if(!await admin())return reply([],403)
 return reply((await db().prepare('SELECT * FROM bookings ORDER BY created DESC').all()).results)
 }
 return reply((await db().prepare("SELECT start,end FROM bookings WHERE status='Vast'").all()).results)
}
const valid=(s)=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
if(req.method!=="POST")return reply(false,405)
 if(req.headers.get('content-type')!=='application/json'||req.headers.get('sec-fetch-site')==='cross-site')return reply(false,403)
 const {action,id,start,end,name,email,msg,n}=await req.json().catch(()=>({}))
 if(action!=='request'&&!await admin())return reply(false,403)
 const free="NOT EXISTS(SELECT 1 FROM bookings b WHERE b.status='Vast' AND b.start<? AND b.end>?)"
 let res
 if(action==='delete')res=await db().prepare('DELETE FROM bookings WHERE id=?').bind(id).run()
 else if(action==='accept')res=await db().prepare("UPDATE bookings SET status='Vast' WHERE id=? AND status='Nieuw' AND NOT EXISTS(SELECT 1 FROM bookings b WHERE b.status='Vast' AND b.start<bookings.end AND b.end>bookings.start)").bind(id).run()
 else{
 if(!valid(start)||!valid(end)||start>=end||start<new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}))return reply(false,400)
 const block=action==='block'
 if(!block&&(typeof name!=="string"||typeof email!=="string"||typeof msg!=="string"||!name?.trim()||!/^\S+@\S+\.\S+$/.test(email)||!['1','2','3','4'].includes(n)||JSON.stringify({name,email,msg}).length>1800))return reply(false,400)
 res=await db().prepare("INSERT INTO bookings SELECT ?,?,?,?,?,? WHERE "+free).bind(crypto.randomUUID(),start,end,JSON.stringify(block?{name:'Handmatig geblokkeerd'}:{name:String(name),email:String(email),n,msg:String(msg)}),block?'Vast':'Nieuw',new Date().toISOString(),end,start).run()
 }
 return reply(true,res.meta.changes?200:409)
}
