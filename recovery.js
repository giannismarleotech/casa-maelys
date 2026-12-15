import {sender,home,htmlMail} from './letters.js'
const accounts=[null,'casamaelysdelsol@gmail.com','giannis@marleo.tech']
export const accountId=name=>typeof name==='string'?accounts.indexOf(name.trim().toLowerCase()):-1
export const recoverySchema=[
 "CREATE TABLE IF NOT EXISTS casa_access(id INTEGER PRIMARY KEY, digest TEXT,salt TEXT,requested INTEGER DEFAULT 0, pending INTEGER DEFAULT 0, recovery TEXT, expires INTEGER DEFAULT 0)",
 "INSERT OR IGNORE INTO casa_access(id) VALUES(1),(2)",
 "CREATE TRIGGER IF NOT EXISTS casa_revoke AFTER UPDATE OF digest ON casa_access BEGIN DELETE FROM casa_sessions WHERE account=NEW.id; END"
]
const bytes=s=>new TextEncoder().encode(s)
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)))
export async function derive(password,salt,pepper){
 const k=await crypto.subtle.importKey('raw',bytes(password+pepper),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:bytes(salt)},k,256))
}
export async function recover(data,env,reply){
 const db=env.DB
 if(data.action==='forgot'){
 const ready=await db.prepare("SELECT 1 FROM casa_letters WHERE connected=1 AND heartbeat>unixepoch()-900").first()
 if(!ready)return reply(false,503)
 const account=accountId(data.username)
 if(account>0){
 await db.prepare("UPDATE casa_access SET requested=unixepoch(),pending=1 WHERE id=? AND requested<unixepoch()-600").bind(account).run()
 }
 return reply(true)
 }
 if(!env.ADMIN_HASH||typeof data.token!=='string'||!/^[a-f0-9-]{72}$/.test(data.token))return reply(false,400)
 const key=await hash(data.token)
 const account=await db.prepare('SELECT id FROM casa_access WHERE id IN (1,2) AND recovery=? AND expires>unixepoch()').bind(key).first()
 if(!account)return reply(false,410)
 if(data.action==='checkReset')return reply(true)
 if(typeof data.password!=='string'||data.password.trim().length<14||data.password.length>256)return reply(false,400)
 const salt=crypto.randomUUID(),digest=await derive(data.password.trim(),salt,env.ADMIN_HASH)
 const r=await db.prepare("UPDATE casa_access SET digest=?,salt=?,recovery=NULL,expires=0,pending=0,requested=0 WHERE id IN (1,2) AND recovery=? AND expires>unixepoch()").bind(digest,salt,key).run()
 return r.meta.changes?reply({username:accounts[account.id]}):reply(false,410)
}
export async function sendReset(env){
 const db=env.DB
 const job=await db.prepare("UPDATE casa_access SET pending=2 WHERE id=(SELECT id FROM casa_access WHERE id IN (1,2) AND pending=1 AND requested>unixepoch()-900 ORDER BY requested LIMIT 1) RETURNING id,requested").first()
 if(!job)return
 const token=crypto.randomUUID()+crypto.randomUUID()
 const r=await db.prepare("UPDATE casa_access SET recovery=?,expires=unixepoch()+1800,pending=0 WHERE id=? AND pending=2 AND requested=?").bind(await hash(token),job.id,job.requested).run()
 if(!r.meta.changes)return
 const letter={subject:'Nieuw wachtwoord voor Casa Maëlys del Sol',textContent:'Je kunt het dashboardwachtwoord eenmalig wijzigen via onderstaande link. De link vervalt na 30 minuten.\n\n'+home+'/beheer#reset='+token+'\n\nHeb je dit niet aangevraagd? Negeer deze mail en deel de link met niemand.'}
 const res=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Casa Maëlys del Sol',email:sender},to:[{email:accounts[job.id]}],...letter,htmlContent:htmlMail({kind:12,subject:letter.subject,body:letter.textContent})}),signal:AbortSignal.timeout(10000)})
 if(!res.ok)await db.prepare("UPDATE casa_access SET recovery=NULL,expires=0,requested=0 WHERE recovery=?").bind(await hash(token)).run()
}
