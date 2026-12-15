import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {onRequest} from './functions/api.js'
const db=new DatabaseSync(':memory:');db.exec(readFileSync('schema.sql','utf8'))
const env={ADMIN_HASH:Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('test'))).toString('hex'),DB:{prepare:q=>({bind:(...args)=>({run:()=>({meta:db.prepare(q).run(...args)}),first:()=>db.prepare(q).get(...args)}),all:()=>({results:db.prepare(q).all()})})}}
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
