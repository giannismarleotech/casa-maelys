import {locale,tr} from './locale'
import TripCost from './tripcost'
import {cfg} from './content'
import {minStay,departure,halves} from './pricing.js'
import {useEffect,useRef,useState} from 'react'
import {CalendarDays,Minus,Plus,UsersRound,X} from 'lucide-react'
const iso=(d:Date)=>d.toISOString().slice(0,10)
export const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
export const short=(d:string)=>d?new Date(d+'T12:00Z').toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Kies datum'
export const nights=(s:string,e:string)=>(Date.parse(e)-Date.parse(s))/86400000
export const clash=(rows:any[],s:string,e:string)=>rows.some(r=>r.status!=='Nieuw'&&r.start<e&&r.end>s)
export function Guests({n,change}:any){
return <div className="guests"><button type="button" aria-label="Gast minder" disabled={+n<=1} onClick={()=>change(String(+n-1))}><Minus size={16}/></button><span aria-live="polite">{n} {+n===1?'gast':'gasten'}</span><button type="button" aria-label="Gast meer" disabled={+n>=4} onClick={()=>change(String(+n+1))}><Plus size={16}/></button></div>
}
export function Dates({rows,start,end,month,M,S,E,clear}:any){
 const minimum=minStay(cfg)
 const now=today(),first=new Date((month||now.slice(0,7))+'-01T00:00Z')
 const day=(n:number)=>iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),n))),move=(n:number)=>M(iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1))).slice(0,7))
 return <div className="picker"><MinimumNotice/><div className="line"><button type="button" aria-label="Vorige maand" disabled={day(1).slice(0,7)<=now.slice(0,7)} onClick={()=>move(-1)}>Vorige</button><strong>{first.toLocaleDateString(locale(),{month:'long',year:'numeric',timeZone:'UTC'})}</strong><button type="button" aria-label="Volgende maand" onClick={()=>move(1)}>Volgende</button></div>
 <div className="cal" key={day(1)}>{'Ma Di Wo Do Vr Za Zo'.split(' ').map(x=><small key={x}>{x}</small>)}{Array.from({length:31},(_,i)=>{
 const d=day(i+1),taken=clash(rows,d,day(i+2)),later=start&&!end&&d>start,out=later&&nights(start,d)>=minimum&&!clash(rows,start,d),unavailable=!later&&d>=now&&clash(rows,d,departure(d,minimum))
 const half=halves(rows,d,start,end)
 return d.slice(0,7)===day(1).slice(0,7)&&<button type="button" key={d} data-split={half.split} data-am={half.left} data-pm={half.right} title={short(d)+half.label} aria-label={short(d)+half.label+(unavailable&&!taken?' · te weinig vrije nachten':taken?(out?' · enkel vertrek':' · bezet'):'')} aria-pressed={d===start||d===end} style={{gridColumnStart:i?undefined:(first.getUTCDay()+6)%7+1}} className={d===start||d===end?'chosen':taken&&!out?'taken':d>start&&d<end?'range':''} disabled={d<now||unavailable||(taken&&!out)||(later&&!out)} onClick={()=>{clear();if(out)E(d);else{S(d);E('')}}}><span>{i+1}</span></button>})}</div>
 <div className="legend"><span>Op aanvraag</span><span>Bezet</span><span>Gekozen</span><span>Voorbij</span></div><div className="halfHint">Links de ochtend, rechts de namiddag. Uitchecken tot 10 uur, inchecken vanaf 14 uur.</div>
 <div className="hint" aria-live="polite">{end?short(start)+' – '+short(end):start?'Kies nog je vertrekdag.':'Kies eerst je aankomstdag.'}{start&&<button type="button" onClick={()=>{S('');E('');clear()}}>Wis data</button>}</div><TripCost start={start} end={end} blocked={start&&clash(rows,start,end||departure(start,minimum))}/></div>
}
export function MinimumNotice(){
 const n=minStay(cfg)
 if(n===1)return null
 return <p className="fine" data-minimum="">{tr('Minimumverblijf')} · {n} {tr('nachten')}</p>
}
export default function Stay(){
 const minimum=minStay(cfg)
 const [s,S]=useState(''),[e,E]=useState(''),[n,C]=useState('2'),[m,M]=useState(''),[rows,R]=useState<any[]|null>(null),[error,F]=useState(false)
 const previous=useRef([s,e])
 const dialog=useRef<HTMLDialogElement>(null)
 async function open(field:string){
 if(!dialog.current?.open)previous.current=[s,e]
 if(field==='start'&&s&&e){M(s.slice(0,7));S('');E('')}
 if(field==='end'&&s){M((e||s).slice(0,7));E('')}
 if(!dialog.current?.open){dialog.current!.returnValue="";dialog.current?.showModal()}
 R(null);F(false);try{const r=await fetch('/api');const data=await r.json();if(!Array.isArray(data))throw Error();R(data)}catch{F(true)}
 }
 return <><form className="bar quick" action="/beschikbaarheid" onSubmit={ev=>{if(!s||!e||nights(s,e)<minimum||clash(rows||[],s,e)){ev.preventDefault();ev.stopPropagation();open(s?'end':'start')}}}>
 <input type="hidden" name="start" value={s}/><input type="hidden" name="end" value={e}/><input type="hidden" name="n" value={n}/>
 {['Aankomst','Vertrek'].map((t,j)=><button type="button" key={t} className="datefield" onClick={()=>open(j?'end':'start')}><CalendarDays/><span><b>{t}</b>{short(j?e:s)}</span></button>)}
 <div className="party"><UsersRound/><div><b>Gasten</b><Guests n={n} change={C}/></div></div>
 <button className="cta">{s&&e?'Naar aanvraag':'Kies je data'}</button></form>
 {s&&e&&<div className="homeCost"><TripCost start={s} end={e} blocked={clash(rows||[],s,e)}/></div>}
 <dialog ref={dialog} className="datepop" onClose={()=>{if(dialog.current?.returnValue!=="ok"){S(previous.current[0]);E(previous.current[1])}}} aria-label="Kies je verblijf"><div className="line"><h2>Je verblijf</h2><button aria-label="Sluiten" onClick={()=>dialog.current?.close()}><X/></button></div>
 {error?<p>De kalender kon niet laden. <a href="/contact">Neem contact op</a> of <button onClick={()=>open('')}>probeer opnieuw</button>.</p>:rows?<Dates start={s} end={e} S={S} E={E} month={m} M={M} rows={rows} clear={()=>{}}/>:'Kalender laden…'}
 <button className="cta" disabled={!s||!e||nights(s,e)<minimum||!rows||error||clash(rows||[],s,e)} onClick={()=>dialog.current?.close("ok")}>Bevestig data {e?' · '+nights(s,e)+(nights(s,e)===1?tr(' nacht'):tr(' nachten')):''}</button></dialog></>
}


