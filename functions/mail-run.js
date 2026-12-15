import {tick} from '../mailworker.js'
export async function onRequest({request,env}){
 const ticket=request.headers.get('X-Casa-Clock')
 if(request.method!=='POST'||!ticket||!/^[a-f0-9-]{72}$/.test(ticket))return new Response(null,{status:403})
 const r=await env.DB.prepare('DELETE FROM casa_clock WHERE ticket=? AND expires>unixepoch()').bind(ticket).run()
 if(r.meta.changes!==1)return new Response(null,{status:403})
 await tick(env)
 return new Response(null,{status:204})
}
