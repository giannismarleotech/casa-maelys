import {initial,tokens,sender,renderMail,sample} from './letters.js'
export const schema=[
 'CREATE TABLE IF NOT EXISTS casa_letters(id INTEGER PRIMARY KEY, version TEXT, config TEXT, heartbeat INTEGER DEFAULT 0, connected INTEGER DEFAULT 0)',
 "INSERT OR IGNORE INTO casa_letters(id,version,config) VALUES(1,'','{}')",
 "CREATE TABLE IF NOT EXISTS casa_outbox(id TEXT PRIMARY KEY,booking TEXT,kind INTEGER,state TEXT,created INTEGER,updated INTEGER,recipient TEXT,subject TEXT,body TEXT,reason TEXT, manual INTEGER DEFAULT 0)",
 "CREATE INDEX IF NOT EXISTS casa_outbox_state ON casa_outbox(state,created)",
 "CREATE TRIGGER IF NOT EXISTS casa_clear AFTER DELETE ON bookings BEGIN DELETE FROM casa_outbox WHERE booking=OLD.id; END",
 ...['INSERT','UPDATE'].map(op=>{
 const add=(k,cond)=>"INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated) SELECT NEW.id||':"+k+"'"+(k===2?"||':'||json_extract(NEW.info,'$.revision')":"")+",NEW.id,"+k+",'Wacht',unixepoch(),unixepoch() WHERE "+cond+" AND json_extract((SELECT config FROM casa_letters WHERE id=1),'$.templates["+k+"].active')=1;"
 const fresh=op==='INSERT'
 return "CREATE TRIGGER IF NOT EXISTS casa_notify_"+op+" AFTER "+op+" ON bookings WHEN json_extract((SELECT config FROM casa_letters WHERE id=1),'$.live')=1 BEGIN "+
 (fresh?add(0,"NEW.status='Nieuw'")+add(8,"NEW.status='Nieuw'"):'')+
 add(1,"NEW.status='Optie'"+(fresh?'':" AND OLD.status<>'Optie'"))+
 add(2,"NEW.status='Vast' AND json_extract(NEW.info,'$.total') IS NOT NULL AND json_extract(NEW.info,'$.deposit') IS NOT NULL AND coalesce(json_extract(NEW.info,'$.email'),'')<>''"+(fresh?'':" AND (OLD.status<>'Vast' OR OLD.start<>NEW.start OR OLD.end<>NEW.end OR json_extract(OLD.info,'$.total') IS NOT json_extract(NEW.info,'$.total') OR json_extract(OLD.info,'$.deposit') IS NOT json_extract(NEW.info,'$.deposit') OR json_extract(OLD.info,'$.email') IS NOT json_extract(NEW.info,'$.email'))"))+" END"
 })]
export const extraTriggers=[9,10].map((k,i)=>{
 const state=i?'Geannuleerd':'Afgewezen'
 return "CREATE TRIGGER IF NOT EXISTS casa_decision_"+k+" AFTER UPDATE ON bookings WHEN OLD.status<>NEW.status AND NEW.status='"+state+"' AND OLD.status<>'Blok' AND json_extract((SELECT config FROM casa_letters WHERE id=1),'$.live')=1 AND json_extract((SELECT config FROM casa_letters WHERE id=1),'$.templates["+k+"].active')=1 BEGIN INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated) VALUES(NEW.id||':"+k+":'||json_extract(NEW.info,'$.revision'),NEW.id,"+k+",'Wacht',unixepoch(),unixepoch()); END"
})
schema.push(...extraTriggers,"CREATE TRIGGER IF NOT EXISTS casa_bond_received AFTER UPDATE OF info ON bookings WHEN OLD.status='Vast' AND NEW.status='Vast' AND coalesce(json_extract(OLD.info,'$.bondState'),'open')='open' AND json_extract(NEW.info,'$.bondState')='paid' AND json_extract(NEW.info,'$.total') IS NOT NULL AND json_extract(NEW.info,'$.deposit') IS NOT NULL AND coalesce(json_extract(NEW.info,'$.email'),'')<>'' AND json_extract((SELECT config FROM casa_letters WHERE id=1),'$.live')=1 AND json_extract((SELECT config FROM casa_letters WHERE id=1),'$.templates[2].active')=1 BEGIN INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated) VALUES(NEW.id||':2:'||json_extract(NEW.info,'$.revision'),NEW.id,2,'Wacht',unixepoch(),unixepoch()); END;")
export const getConfig=async db=>{
 const r=await db.prepare('SELECT * FROM casa_letters WHERE id=1').first()
 const config=r.version?JSON.parse(r.config):initial
 if(config.templates.length===9)config.templates.push(...initial.templates.slice(9))
 return {config,version:r.version,connected:!!r.connected&&Date.now()/1000-r.heartbeat<900,heartbeat:r.heartbeat}
}
export const unpack=b=>({...JSON.parse(b.info),id:b.id,status:b.status,start:b.start,end:b.end})
export function eligible(k,b){
 if(!b||b.block)return false
 if(k===0||k===8)return b.status==='Nieuw'
 if(k===9)return b.status==='Afgewezen'
 if(k===10)return b.status==='Geannuleerd'
 if(k===11)return !!b.email
 if(k===1)return b.status==='Optie'
 if(b.status!=='Vast')return false
 if(k===2)return true
 if(b.agreement&&!b.signedAt&&[4,5,6,7].includes(k))return false
 return k!==3||(b.total!=null&&(b.total>(b.paid||0)||(b.deposit>0&&!['paid','returned'].includes(b.bondState))))
}
export function valid(c){
 const str=(s,max)=>typeof s==='string'&&s.length<=max
 return c&&typeof c.live==='boolean'&&Object.keys(initial.details).every(k=>str(c.details?.[k],2000))&&Array.isArray(c.templates)&&c.templates.length===12&&c.templates.every((t,i)=>t&&str(t.subject,150)&&t.subject.trim()&&!/[\r\n]/.test(t.subject)&&str(t.body,6000)&&t.body.trim()&&(i===11?t.body.includes('{antwoord}')&&!t.subject.includes('{antwoord}'):!(t.body+t.subject).includes('{antwoord}'))&&typeof t.active==='boolean'&&Number.isInteger(t.days)&&t.days>=0&&t.days<=365&&![t.subject,t.body].some(s=>/[{}]/.test(s.replace(/\{([^{}]*)\}/g,(m,k)=>tokens.includes(k)?'':m))))
}
export async function mailApi(db,req,reply){
 const state=await getConfig(db)
 if(req.method==='GET'){
 const id=new URL(req.url).searchParams.get('booking')
 const rows=id?await db.prepare('SELECT * FROM casa_outbox WHERE booking=? ORDER BY created DESC').bind(id).all():await db.prepare('SELECT * FROM casa_outbox ORDER BY created DESC LIMIT 100').all()
 return reply({...state,logs:rows.results})
 }
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json')return reply(false,400)
 const d=await req.json().catch(()=>null)
 if(!d||d.version!==state.version)return reply(false,409)
 if(d.action==='save'){
 if(!valid(d.config)||JSON.stringify(d.config).length>95000)return reply(false,400)
 if(d.config.live&&!state.connected&&!state.config.live)return reply(false,428)
 const version=crypto.randomUUID()
 const r=await db.prepare('UPDATE casa_letters SET config=?,version=? WHERE id=1 AND version=?').bind(JSON.stringify(d.config),version,d.version).run()
 return r.meta.changes?reply({version}):reply(false,409)
 }
 if(!state.connected)return reply(false,428)
 let booking=null,kind=d.kind
 if(d.action==='answer'){
 if(!state.config.live||!state.config.templates[11].active)return reply(false,428)
 if(typeof d.id!=='string'||typeof d.answer!=='string'||!d.answer.trim()||d.answer.length>4000||typeof d.revision!=='string'||!/^([a-f0-9-]{36})$/.test(d.once))return reply(false,400)
 const row=await db.prepare('SELECT * FROM bookings WHERE id=?').bind(d.id).first()
 if(!row||row.info!==d.revision)return reply(false,409)
 const b=unpack(row)
 const m=renderMail(state.config,11,{...b,antwoord:d.answer.trim()})
 if(!eligible(11,b)||m.missing.length)return reply(false,422)
 const r=await db.prepare("INSERT OR IGNORE INTO casa_outbox(id,booking,kind,state,created,updated,manual,recipient,subject,body) SELECT ?,id,11,'Wacht',unixepoch(),unixepoch(),1,?,?,? FROM bookings WHERE id=? AND info=?").bind(d.once,b.email,m.subject,m.body,d.id,row.info).run()
 return reply(true,r.meta.changes?200:409)
 }
 if(d.action==='resend'){
 if(!state.config.live)return reply(false,428)
 const log=await db.prepare('SELECT * FROM casa_outbox WHERE id=?').bind(d.id).first()
 if(!log?.booking||['Wacht','Bezig'].includes(log.state))return reply(false,400)
 const b=await db.prepare('SELECT * FROM bookings WHERE id=?').bind(log.booking).first()
 booking=log.booking;kind=log.kind
 if(kind===11){
 if(!b||!log.body||!state.config.templates[11].active||unpack(b).email!==log.recipient)return reply(false,422)
 const result=await db.prepare("INSERT INTO casa_outbox(id,booking,kind,state,created,updated,manual,recipient,subject,body) SELECT ?,?,11,'Wacht',unixepoch(),unixepoch(),1,?,?,? WHERE NOT EXISTS(SELECT 1 FROM casa_outbox WHERE booking=? AND kind=11 AND updated>unixepoch()-60)").bind(crypto.randomUUID(),booking,log.recipient,log.subject,log.body,booking).run()
 return reply(true,result.meta.changes?200:429)
 }
 if(!b||!eligible(kind,unpack(b))||renderMail(state.config,kind,unpack(b)).missing.length)return reply(false,422)
 }else if(d.action!=='test'||!Number.isInteger(kind)||kind<0||kind>11)return reply(false,400)
 const r=await db.prepare("INSERT INTO casa_outbox(id,booking,kind,state,created,updated,manual) SELECT ?,?,?,'Wacht',unixepoch(),unixepoch(),1 WHERE NOT EXISTS(SELECT 1 FROM casa_outbox WHERE booking IS ? AND kind=? AND (state IN ('Wacht','Bezig') OR updated>unixepoch()-60))").bind(crypto.randomUUID(),booking,kind,booking,kind).run()
 return reply(true,r.meta.changes?200:429)
}
