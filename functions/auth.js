import {session} from '../sessions.js'
export async function onRequest({request,env}){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
 try{return await session(request,env,reply)}
 catch(error){console.error('Casa login',error.name,error.message?.split(':')[0]);return reply(false,503)}
}
