export const scheduleTable='CREATE TABLE IF NOT EXISTS casa_clock (ticket TEXT PRIMARY KEY, expires INTEGER NOT NULL)'
export async function schedule(env){
 const db=env.DB, ticket=crypto.randomUUID()+crypto.randomUUID()
 await db.prepare('DELETE FROM casa_clock WHERE expires<=unixepoch()').run()
 await db.prepare('INSERT INTO casa_clock VALUES(?,unixepoch()+90)').bind(ticket).run()
 try{
 const r=await fetch('https://casamaelysdelsol.be/mail-run',{method:'POST',headers:{'X-Casa-Clock':ticket},redirect:'error'})
 if(!r.ok)throw Error('Mailronde HTTP '+r.status)
 }finally{await db.prepare('DELETE FROM casa_clock WHERE ticket=?').bind(ticket).run()}
}
export default {scheduled(event,env,ctx){ctx.waitUntil(schedule(env))},fetch(){return new Response(null,{status:404})}}
