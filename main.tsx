import {labels} from './photo'
import {meta as getMeta} from './seo-data'
import {current,lang,langs,pages,url} from './locale'
import {cfg,preview,paint,read} from './content'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import Site from './site'
const root=createRoot(document.getElementById('root')!)
const routes=['','fotos','appartement','omgeving','prijzen','contact','privacy','beheer','beschikbaarheid','gastengids']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const intro=document.querySelector<HTMLElement>('#dawn')!
let first=!preview&&current()===''&&!reduced.matches
try{if(sessionStorage.getItem('casa-dawn')&&!location.search.includes('intro=1'))first=false;if(first)sessionStorage.setItem('casa-dawn','1')}catch{}
if(first){document.body.classList.add('first');const skip=()=>{intro.remove();document.body.classList.remove('first')};intro.onclick=skip;setTimeout(skip,2330)}else intro.remove()
const render=()=>{let p=current();if(!routes.includes(p))p=''
flushSync(()=>root.render(<Site key={location.href} p={p}/>))
if(p!=='beheer'){
 const meta=getMeta(lang(),p)
 if(meta){
 document.title=meta[0]
 const ld=document.querySelector('script[type="application/ld+json"]');if(ld){const data=JSON.parse(ld.textContent||'{}');Object.assign(data,{url:location.origin+url(p),name:meta[0],description:meta[1]});ld.textContent=JSON.stringify(data)}
 for(const key of ['description','og:description','og:title','og:url','twitter:title','twitter:description']){
 const node=document.querySelector<HTMLMetaElement>('meta[name="'+key+'"],meta[property="'+key+'"]')
 if(node)node.content=key.endsWith('url')?location.origin+url(p):meta[key.endsWith('title')?0:1]
 }
 document.querySelectorAll<HTMLLinkElement>('link[rel=canonical],link[hreflang]').forEach(n=>n.href=url(p,n.hreflang==='x-default'?'nl':n.hreflang||lang()))
 document.querySelector<HTMLMetaElement>('meta[name=robots]')!.content=['privacy','gastengids'].includes(p)?'noindex,follow':'index,follow,max-image-preview:large'
 }

 const items=paint(document.getElementById('root')!,p)
 if(preview)(parent as any).studioReady?.(window,items)
}}
async function start(){
 if(location.pathname.split('/')[1]!=='beheer'){
 if(preview)Object.assign(cfg,(parent as any).studioDraft)
 else try{Object.assign(cfg,(await read()).settings)}catch{
 const error=document.createElement('p');error.setAttribute('role','alert');error.textContent=({nl:'Laden mislukt. Vernieuw de pagina.',en:'Please reload this page.',fr:'Veuillez recharger la page.',de:'Bitte Seite neu laden.'} as any)[lang()];document.body.prepend(error);intro.remove();return}
 }
 for(const x of (cfg as any).album||[])labels[x.id]=x.title
 render()
}
start()
if(preview){
 document.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation()},true)
 document.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()},true)
}
const veil=document.getElementById('veil')!
let count=0
function go(url:URL,back=false){
 const id=++count;intro.remove();document.body.classList.remove('first')
 const swap=()=>{if(id!==count)return
 if(!back)history.pushState(null,'',url)
 render();window.scrollTo(0,0);document.querySelector('main')?.setAttribute('tabindex','-1')
 document.querySelector<HTMLElement>('main')?.focus({preventScroll:true})}
 if(reduced.matches){swap();return}
 veil.getAnimations().forEach(x=>x.cancel())
 const a=veil.animate([{transform:'translateY(110%)'},{transform:'translateY(0)',offset:.44},{transform:'translateY(0)',offset:.53},{transform:'translateY(-110%)'}],{duration:760,easing:'ease-in-out',fill:'both'})
 setTimeout(swap,350);a.onfinish=()=>a.cancel()
}
document.addEventListener('click',e=>{
 const a=(e.target as Element).closest('a');if(!a||a.hasAttribute("data-replay")||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||a.target||a.download)return
 const url=new URL(a.href);if(url.pathname==='/beheer')return;if(url.origin!==location.origin||!routes.includes(current(url.pathname))||a.hasAttribute('hreflang')||url.hash)return
 e.preventDefault();if(url.href===location.href){window.scrollTo({top:0,behavior:'smooth'});return}go(url)
})
document.addEventListener('submit',e=>{const f=e.target as HTMLFormElement;if(e.defaultPrevented||!f.matches('.bar'))return
 e.preventDefault();const url=new URL(f.action);new FormData(f).forEach((v,k)=>url.searchParams.set(k,String(v)));go(url)})
history.scrollRestoration='manual';addEventListener('popstate',()=>{
 if(location.pathname==='/beheer'&&location.hash.startsWith('#reset=')){location.reload();return}
 go(new URL(location.href),true)
})

