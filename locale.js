import words from './translations.json' with {type:'json'}
export const langs=['nl','en','fr','de']
export const pages=['','appartement','fotos','omgeving','prijzen','contact','beschikbaarheid','privacy','gastengids']
const routes=[
 pages,
 ['','apartment','photos','local-area','rates','contact','availability','privacy','guest-guide'],
 ['','appartement','photos','alentours','tarifs','contact','disponibilites','confidentialite','guide'],
 ['','ferienwohnung','fotos','umgebung','preise','kontakt','verfuegbarkeit','datenschutz','gaestefuehrer']]
export const lang=()=>langs.includes(location.pathname.split('/')[1])?location.pathname.split('/')[1]:'nl'
export const locale=()=>({nl:'nl-BE',fr:'fr-FR',en:'en-GB',de:'de-DE'})[lang()]
export function current(path=location.pathname){
 const [a,b]=path.slice(1).split('/')
 return langs.includes(a)?pages[routes[langs.indexOf(a)].indexOf(b||'')]||'':a
}
export function url(page,l=lang()){
 if(!pages.includes(page)||l==='nl')return '/'+page
 return '/'+l+'/'+routes[langs.indexOf(l)][pages.indexOf(page)]
}
export function tr(s,l=lang()){
 if(l==='nl'||typeof s!=='string')return s
 const k=s.trim().replace(/\s+/g,' ')
 const hit=words[k]?.[langs.indexOf(l)-1]
 if(hit)return s.replace(s.trim(),()=>hit)
 if(s.includes(' · '))return s.split(' · ').map(x=>tr(x,l)).join(' · ')
 return s
}
