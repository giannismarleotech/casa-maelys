import * as React from 'react'
import {lang,tr,url,pages} from './locale'
export const Frag=React.Fragment
export function el(type,props,...children){
 if(typeof type==='string'){
  if(props){
   for(const k of ['href','action']){
    const v=props[k]
    if(typeof v==='string'&&v.startsWith('/')&&pages.includes(v.slice(1))&&!props.hrefLang)props[k]=url(v.slice(1))
   }
   for(const k of ['aria-label','alt','placeholder','title'])if(props[k])props[k]=tr(props[k])
  }
  if(lang()!=='nl')children=children.map(c=>tr(c))
 }
 return React.createElement(type,props,...children)
}
