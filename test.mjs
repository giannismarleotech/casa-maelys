import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {onRequest} from './functions/api.js'
const db=new DatabaseSync(':memory:');db.exec(readFileSync('schema.sql','utf8'))
const env={ADMIN_HASH:Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('test'))).toString('hex'),DB:{prepare:q=>({first:()=>db.prepare(q).get(),run:()=>db.prepare(q).run(),bind:(...args)=>({run:()=>({meta:db.prepare(q).run(...args)}),first:()=>db.prepare(q).get(...args)}),all:()=>({results:db.prepare(q).all()})})}}
const call=async(body,adm=false,path='')=>onRequest({env,request:new Request('https://localhost/api'+path,{method:body?'POST':'GET',headers:{authorization:adm?'test':'','content-type':'application/json'},body:JSON.stringify(body)})})
const a={action:'request',name:'Test',email:'qa@example.com',msg:'',n:'2',start:'2028-01-21',end:'2028-01-26'}
const get=async()=>await (await call(undefined,true,'?beheer')).json()
const pub=async()=>await (await call()).json()
const post=async(body,adm=true,status=200)=>assert.equal((await call(body,adm)).status,status)
const update=(r,status)=>({...a,id:r.id,action:'update',status,previous:r.info,before:r.status,paid:135,total:450})
assert.equal((await call(undefined,false,'?beheer')).status,403)
await post({...a,n:'6'},false,400)
await post(a,false)
assert.deepEqual(await pub(),[])
let [r]=await get()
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
const settings={rates:[450,525,700,825],year:2026,clean:90,bond:300,kwh:70,extra:0.5,tel:'+32 123 456 789',email:'qa@example.com',fb:'https://www.facebook.com/example',map:'https://www.google.com/maps/',slides:[61,63,50,14,39],copy:{'|Welcome':'Hallo'},photos:{'|14':61}}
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
