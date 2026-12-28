import {current} from './locale'
import {cfg,preview,paint,read} from './content'
import sizes from './dimensions.json'
import {useEffect,useRef,useState} from 'react'
const file=(n:number)=>n>=1000?'/api?beeld='+n:'/'+n+'.webp'
const thumb=(n:number,w:number)=>n>=1000?file(n):'/beelden/'+n+'-'+w+'.webp'
export const large=(n:number)=>window.innerWidth*window.devicePixelRatio<=960?thumb(n,960):file(n)
export const labels:Record<number,string>={
67:'Interieur van de casa',3:'Gastenboek',4:'Badkamer met douchebak',6:'Tweepersoonsbed',7:'Keuken met oven en kookplaat',8:'Eettafel bij het terras',9:'Vazen op het houten tafeltje',10:'Opgemaakte bedden',11:'Wanddecoratie',13:'Aanrecht en kookplaat',14:'Buitentafel aan de tuin',19:'Wastafel met spiegel',20:'Kinderstoel',24:'Slaapkamer met tweepersoonsbed',26:'Ontbijt op het terras',30:'Keuken met koelkast',36:'Ligstoelen in de tuin',37:'Terras aan zee',39:'Wandelpad langs de kust',40:'Slaapkamer met twee bedden',42:'Plein met palmbomen en terrassen',43:'Palmbomen bij het terras',44:'Leeslamp en kamerplant',46:'Strand aan de Costa Blanca',48:'Kustpad langs de rotsen',49:'Badkamer met douche',50:'Zithoek met bank',51:'Eethoek',52:'Keukengerei',58:'Salontafeltjes',59:'Koffiehoek',61:'Zonneterras met loungehoek',63:'Woonkamer en eethoek'}
export function Photo({id,layout='(max-width:760px) 90vw, 45vw',early=false}:{id:number,layout?:string,early?:boolean}){
 const slot=current()+'|'+id
 id=cfg.photos[slot]||id
 if(id>=1000)return <img data-slot={slot} decoding="async" loading={early?'eager':'lazy'} src={file(id)} alt={labels[id]}/>
 const [w,h]=sizes[id as keyof typeof sizes]
 return <img data-slot={slot} width={w} height={h} decoding="async" loading={early?'eager':'lazy'} src={file(id)} sizes={layout} srcSet={thumb(id,480)+' 480w, '+thumb(id,960)+' 960w, '+file(id)+' '+w+'w'} alt={labels[id]} onError={e=>{const el=e.currentTarget;if(el.hasAttribute('srcset')){el.removeAttribute('srcset');el.src=file(id)}else if(!el.dataset.retry){el.dataset.retry='1';el.src=thumb(id,960)}}}/>
}
export function useFrames(ids:number[],active=true){
 const [index,set]=useState(0),[pending,go]=useState(0),[error,fail]=useState(false)
 const cache=useRef(new Map<number,HTMLImageElement>())
 const [src,show]=useState('')
 useEffect(()=>{
 if(!active)return
 let valid=true
 const load=async(id:number)=>{
 const path=large(id)
 const prev=cache.current.get(id)
 if(prev?.naturalWidth)return prev
 for(const url of new Set([path,file(id),thumb(id,960)])){
 const img=new Image()
 img.src=url
 try{await img.decode();cache.current.set(id,img);return img}catch{}
 }
 throw Error('photo')
 }
 fail(false)
 load(ids[pending]).then(img=>{if(valid){show(img.src);set(pending)}}).catch(()=>{if(valid)fail(true)})
 const t=setTimeout(()=>{if(valid)load(ids[(pending+1)%ids.length]).catch(()=>{})},1100)
 return()=>{valid=false;clearTimeout(t)}
 },[pending,active,ids])
 return {index,go,src,error,move:(d:number)=>go(j=>(j+d+ids.length)%ids.length)}
}

