import {standardRates} from './pricing.js'
export const defaults={...standardRates,minNights:1,kwh:120,extra:0.5,tel:'+32 468 59 96 97',email:'Casamaelysdelsol@gmail.com',fb:'https://www.facebook.com/profile.php?id=61591450533141',map:'https://www.google.com/maps/search/?api=1&query=Valentino+Golf+Villamartin+Orihuela+Costa+Spain',slides:[61,63,50,14,39],copy:{} as Record<string,string>,photos:{} as Record<string,number>}
export const cfg=structuredClone(defaults)
export const preview=parent!==window&&location.search==='?studio'
export async function read(){
 const r=await fetch('/api?website',{cache:'no-store'})
 if(!r.ok)throw Error()
 const {version,settings}=await r.json()
 return {version,settings:{...structuredClone(defaults),...settings}}
}
export function paint(root:HTMLElement,page:string,settings=cfg){
 const walk=root.ownerDocument.createTreeWalker(root,4)
 const items=new Map<string,Text[]>()
 let n:Text|null
 while(n=walk.nextNode() as Text|null){
 const el=n.parentElement!,raw=n.data.trim()
 if(!raw||!/[A-Za-zÀ-ž]/.test(raw)||el.closest('form,svg,script,style,dialog,select,.bill,.season strong,.fine,.bar,.reservation,.slideNav,.album,.filters,[role=status],.channels,.included span:last-child,.maker,a[href^="mailto:"],a[href^="tel:"],.lead[data-price]')||raw.includes('@')||raw.includes('€'))continue
 const key=(el.closest('header,footer')?'shared':page)+'|'+raw
 if(!items.has(key))items.set(key,[])
 items.get(key)!.push(n)
 if(settings.copy[key])n.data=n.data.replace(raw,()=>settings.copy[key])
 }
 return items
}

