import {tick} from './mailworker.js'
export function dispatch(ctx){
 if(!ctx.env.BREVO_API_KEY||!ctx.waitUntil)return
 ctx.waitUntil(tick(ctx.env,new Date(),true).catch(()=>console.error('Mailplanner neemt verzending over')))
}
