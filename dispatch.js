export function dispatch(ctx){
 if(!ctx.env.MAILER||!ctx.waitUntil)return
 ctx.waitUntil(ctx.env.MAILER.fetch('https://mail.internal/send',{method:'POST'}).then(r=>{if(!r.ok)console.error('Verzendronde uitgesteld',r.status)}).catch(()=>console.error('Mailplanner neemt verzending over')))
}
