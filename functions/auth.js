import {dispatch} from '../dispatch.js'
import {session} from '../sessions.js'
export async function onRequest(ctx){
 const {request,env}=ctx
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
 try{const forgot=request.clone().json().then(x=>x.action==='forgot').catch(()=>false)
 const res=await session(request,env,reply)
 if(res.ok&&await forgot)dispatch(ctx)
 return res}
 catch(error){console.error('Casa login',error.name,error.message?.split(':')[0]);return reply(false,503)}
}
