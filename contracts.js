import {contractPDF,clauses} from './contract-pdf.js'
import {bookingRef,home} from './letters.js'
import {validPhone} from './phone.js'
export const contractSchema=[
`CREATE TRIGGER IF NOT EXISTS casa_issue_contract AFTER UPDATE OF info ON bookings WHEN NEW.status='Vast' AND OLD.status='Vast' AND json_extract(NEW.info,'$.agreement.code') IS NOT NULL AND json_extract(NEW.info,'$.agreement.code') IS NOT json_extract(OLD.info,'$.agreement.code') BEGIN
 INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated)
 SELECT NEW.id||':2:'||json_extract(NEW.info,'$.revision'),NEW.id,2,'Wacht',unixepoch(),unixepoch() FROM casa_letters WHERE id=1 AND json_extract(config,'$.live')=1 AND json_extract(config,'$.templates[2].active')=1;
 END`,
'CREATE TABLE IF NOT EXISTS casa_landlord(id INTEGER PRIMARY KEY, details TEXT NOT NULL)',
'CREATE TABLE IF NOT EXISTS casa_contracts(code TEXT PRIMARY KEY, booking TEXT NOT NULL, signed TEXT NOT NULL, file TEXT NOT NULL, digest TEXT NOT NULL)',
'CREATE INDEX IF NOT EXISTS casa_docs ON casa_contracts(booking)',
`CREATE TRIGGER IF NOT EXISTS casa_record_signature AFTER INSERT ON casa_contracts BEGIN
 UPDATE bookings SET info=json_set(info,'$.signedAt',NEW.signed,'$.revision',NEW.code) WHERE id=NEW.booking AND status='Vast' AND json_extract(info,'$.agreement.code')=NEW.code;
 INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated)
 SELECT NEW.booking||':signed:'||NEW.code,NEW.booking,2,'Wacht',unixepoch(),unixepoch() FROM casa_letters WHERE id=1 AND json_extract(config,'$.live')=1 AND json_extract(config,'$.templates[2].active')=1;
 END`,
'CREATE TRIGGER IF NOT EXISTS casa_delete_docs AFTER DELETE ON bookings BEGIN DELETE FROM casa_contracts WHERE booking=OLD.id; END'
]
const enc=s=>new TextEncoder().encode(s)
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
const sha=async data=>hex(await crypto.subtle.digest('SHA-256',data))
const stamp=()=>new Date().toLocaleString('nl-BE',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'medium'})+' (lokale tijd)'
export function base64(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(s)
}
export async function planAgreement(db,old,info,start,end,status,id,action,external){
 if(info.block)return
 const prev=old?JSON.parse(old.info):{}
 if(status!=='Vast'){
 if(prev.externalAt)info.externalAt=prev.externalAt
 if(prev.signedAt){info.signedAt=prev.signedAt;info.agreement=prev.agreement}
 return
 }
 const changed=old?.status!=='Vast'||start!==old.start||end!==old.end||['name','email','total','deposit','n','phone'].some(k=>(prev[k]??'')!==(info[k]??''))
 if(external===true||(external==null&&prev.externalAt)){
  if(action||prev.signedAt||(!old&&external!==true))throw Error('conflicting contract')
  if(changed&&external!==true)throw Error('confirm external contract')
  info.externalAt=changed||!prev.externalAt?stamp():prev.externalAt
  return
 }
 if(prev.externalAt&&external===false)action=true
 if(!changed&&!action){
 if(prev.agreement){info.agreement=prev.agreement;info.signedAt=prev.signedAt||null}
 return
 }
 if(!info.email||info.total==null){if(prev.agreement)throw Error('missing');return}
 if(action&&prev.signedAt&&!changed)throw Error('signed')
 const owner=await db.prepare('SELECT details FROM casa_landlord WHERE id=1').first()
 if(!owner)throw Error('missing')
 const cfg=JSON.parse((await db.prepare('SELECT config FROM casa_letters WHERE id=1').first()).config)
 const iban=cfg.details.betaling.match(/\b[A-Z]{2}\d{2}(?:[ ]?\d{4}){3}\b/)?.[0]
 if(!iban)throw Error('iban')
 const days=cfg.templates[3].days
 info.agreement={code:crypto.randomUUID(),ref:bookingRef(id),approved:stamp(),owner:JSON.parse(owner.details),iban,days,deadline:new Date(Date.parse(start)-86400000*days).toISOString().slice(0,10),start,end,nights:(Date.parse(end)-Date.parse(start))/86400000,name:info.name,n:info.n,phone:info.phone,email:info.email,total:info.total,deposit:info.deposit,clean:info.clean,kwh:info.kwh,extra:info.extra}
 contractPDF(info.agreement)
}
const signKey=async secret=>crypto.subtle.importKey('raw',enc(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
export async function signingLink(env,b){
 if(!env.ADMIN_HASH)throw Error('no key')
 const msg=b.id+'.'+b.agreement.code+'.'+(Math.floor(Date.now()/1000)+14*86400)
 const mac=hex(await crypto.subtle.sign('HMAC',await signKey(env.ADMIN_HASH),enc('contract-v1:'+msg)))
 return home+'/contract#'+msg+'.'+mac
}
function checked(g){
 if(!g||g.accept!==true||!validPhone(g.phone)||!Array.isArray(g.ink)||g.ink.length>60)return false
 for(const [k,min,max] of [['name',2,90],['address',8,130],['identity',4,32],['place',2,35]]){
 const v=g[k]
 if(typeof v!=='string'||v.trim().length<min||v.length>max||!/^[ -~À-ÿ’–]+$/.test(v)||!/[0-9A-Za-zÀ-ÿ]/.test(v))return false
 }
 if(!/^[A-Za-z0-9 -]+$/.test(g.identity)||g.identity.replace(/[- ]/g,'').length<4)return false
 let count=0,length=0
 for(const stroke of g.ink){
 if(!Array.isArray(stroke)||!stroke.length)return false
 let last
 for(const xy of stroke){
 if(++count>3000||!Array.isArray(xy)||xy.length!==2||!xy.every(x=>Number.isFinite(x)&&x>=0&&x<=1))return false
 if(last)length+=Math.hypot(xy[0]-last[0],xy[1]-last[1])
 last=xy
 }
 }
 return count>=6&&length>.1
}
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
function pdf(bytes,ref,inline=false){return new Response(bytes,{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':(inline?'inline':'attachment')+'; filename="Contract-'+ref+'.pdf"'}})}
export async function verifiedDocument(db,id,code){
 const r=await db.prepare('SELECT * FROM casa_contracts WHERE booking=? AND code=?').bind(id,code).first()
 if(!r)return null
 const bytes=Uint8Array.from(atob(r.file),c=>c.charCodeAt(0))
 if(await sha(bytes)!==r.digest)throw Error('Documentcontrole mislukt')
 return bytes
}
export async function contracts(ctx,admin,reply){
 const {request:req,env}=ctx,db=env.DB,u=new URL(req.url)
 if(req.method==='GET'){
 if(!await admin())return reply(false,403)
 const id=u.searchParams.get('booking'),code=u.searchParams.get('code')
 const inline=u.searchParams.get('inline')==='1'
 if(!id)return reply(false,400)
 if(u.searchParams.has('draft')){
 const row=await db.prepare("SELECT info FROM bookings WHERE id=? AND status='Vast'").bind(id).first()
 const info=row&&JSON.parse(row.info)
 if(!info?.agreement||info.signedAt||info.agreement.code!==u.searchParams.get('draft'))return reply(false,404)
 return pdf(contractPDF(info.agreement),bookingRef(id)+'-ongetekend',inline)
 }
 if(code){
 const bytes=await verifiedDocument(db,id,code)
 if(!bytes)return reply(false,404)
 return pdf(bytes,bookingRef(id)+'-'+code.slice(0,8),inline)
 }
 return reply((await db.prepare('SELECT signed,code FROM casa_contracts WHERE booking=? ORDER BY rowid DESC').bind(id).all()).results)
 }
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||!env.ADMIN_HASH||req.headers.get('sec-fetch-site')==='cross-site')return reply(false,403)
 const raw=await req.text()
 if(raw.length>150000)return reply(false,413)
 const data=JSON.parse(raw),token=data.token
 if(typeof token!=='string'||!/^[-a-f0-9]{36}\.([-a-f0-9]{36})\.\d{10}\.[0-9a-f]{64}$/.test(token))return reply(false,410)
 const [id,code,expiry,mac]=token.split('.')
 if(+expiry<Date.now()/1000||!await crypto.subtle.verify('HMAC',await signKey(env.ADMIN_HASH),Uint8Array.from(mac.match(/../g),s=>parseInt(s,16)),enc('contract-v1:'+token.slice(0,-65))))return reply(false,410)
 const row=await db.prepare("SELECT info FROM bookings WHERE id=? AND status='Vast'").bind(id).first()
 const info=row&&JSON.parse(row.info),t=info?.agreement
 if(!t||t.code!==code||info.signedAt)return reply(false,410)
 if(data.action==='read')return reply({...t,terms:clauses(t)})
 if(data.action==='preview')return pdf(contractPDF(t),t.ref)
 if(data.action!=='sign'||!checked(data.guest))return reply(false,422)
 const signed=stamp(),g={...data.guest,code,signed}
 let bytes
 try{bytes=contractPDF(t,g)}catch{return reply(false,422)}
 const digest=await sha(bytes)
 const result=await db.prepare("INSERT OR IGNORE INTO casa_contracts(code,booking,signed,file,digest) SELECT ?,?,?,?,? FROM bookings WHERE id=? AND status='Vast' AND info=?").bind(code,id,signed,base64(bytes),digest,id,row.info).run()
 if(!result.meta.changes)return reply(false,409)
 return pdf(bytes,t.ref)
}

