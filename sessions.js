import {accountId,recover,derive,recoverySchema} from './recovery.js'
export const sessions=[...recoverySchema,
 'CREATE TABLE IF NOT EXISTS casa_sessions(hash TEXT PRIMARY KEY, expires INTEGER NOT NULL,account INTEGER NOT NULL DEFAULT 1)',
 'CREATE TABLE IF NOT EXISTS casa_limits(hash TEXT PRIMARY KEY, attempts INTEGER, expires INTEGER)'
]
async function sha(text){
 const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(d),n=>n.toString(16).padStart(2,'0')).join('')
}
const cookie=req=>req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-casa=([a-f0-9-]{72})(?:;|$)/)?.[1]
const safe=req=>!['cross-site','same-site'].includes(req.headers.get('sec-fetch-site'))&&(!req.headers.get('origin')||req.headers.get('origin')===new URL(req.url).origin)
export async function active(req,env){
 const t=cookie(req)
 if(!t||!safe(req)||!env.ADMIN_HASH)return false
 return !!await env.DB.prepare('SELECT 1 FROM casa_sessions WHERE hash=? AND expires>unixepoch()').bind(await sha(t+env.ADMIN_HASH)).first()
}
export async function session(req,env,reply){
 if(!safe(req)||req.method!=='POST'||req.headers.get('content-type')!=='application/json')return reply(false,403)
 const data=await req.json().catch(()=>null)
 const db=env.DB
 const result=(token,age)=>Response.json(true,{headers:{'Cache-Control':'private, no-store','Set-Cookie':'__Host-casa='+token+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'}})
 if(data?.logout){
 if(cookie(req))await db.prepare('DELETE FROM casa_sessions WHERE hash=?').bind(await sha(cookie(req)+env.ADMIN_HASH)).run()
 return result('',0)
 }
 if(data?.action==='checkReset'||data?.action==='forgot'||data?.action==='reset')return recover(data,env,reply)
 if(!env.ADMIN_HASH||typeof data?.code!=='string'||!data.code||data.code.length>256)return reply(false,403)
 const ip=await sha((req.headers.get('cf-connecting-ip')||'local')+env.ADMIN_HASH)
 await db.prepare('DELETE FROM casa_limits WHERE expires<=unixepoch()').run()
 await db.prepare('INSERT INTO casa_limits(hash,attempts,expires) VALUES(?,1,unixepoch()+900) ON CONFLICT(hash) DO UPDATE SET attempts=casa_limits.attempts+1').bind(ip).run()
 const r=await db.prepare('SELECT attempts FROM casa_limits WHERE hash=?').bind(ip).first()
 if(!r||r.attempts>8)return reply(false,429)
 const account=accountId(data.username)
 if(account<1)return reply(false,403)
 const owner=await db.prepare("SELECT coalesce(salt,'') AS salt,coalesce(digest,'') AS digest FROM casa_access WHERE id=?").bind(account).first()
 if(!owner||(account!==1&&(!owner.digest||!owner.salt)))return reply(false,403)
 const digest=owner.salt?await derive(data.code,owner.salt,env.ADMIN_HASH):await sha(data.code)
 const expected=owner.digest||env.ADMIN_HASH
 let diff=digest.length^expected.length
 for(let i=0;i<64;i++)diff|=digest.charCodeAt(i)^expected.charCodeAt(i)
 if(diff)return reply(false,403)
 await db.prepare('DELETE FROM casa_limits WHERE hash=?').bind(ip).run()
 await db.prepare('DELETE FROM casa_sessions WHERE expires<=unixepoch()').run()
 const id=crypto.randomUUID()+crypto.randomUUID()
 const age=data.remember===true?30*86400:28800
 const created=await db.prepare("INSERT INTO casa_sessions(hash,expires,account) SELECT ?,unixepoch()+?,id FROM casa_access WHERE id=? AND coalesce(digest,'')=?").bind(await sha(id+env.ADMIN_HASH),age,account,owner.digest).run()
 if(!created.meta.changes)return reply(false,403)
 return result(id,age)
}

