'use client'
import {useEffect,useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
const iso=(d:Date)=>d.toISOString().slice(0,10)
const fmt=(s:string)=>s?s.split('-').reverse().join('/'):'—'
export default function Calendar({admin}:{admin:boolean}){
 const [rows,set]=useState<any[]>([]),[ready,R]=useState(false),[notice,N]=useState(''),[month,M]=useState(''),[start,S]=useState(''),[end,E]=useState(''),[busy,B]=useState(false),[count,C]=useState('2')
 const [key,K]=useState('');const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
 async function load(){
 try{const r=await fetch('/api'+(admin?'?beheer':''),{headers:admin?{authorization:key}:{}})
 if(!r.ok){R(false);N(r.status===403?'Vul je persoonlijke beheercode in.':'Kalender niet bereikbaar.');return}
 set(await r.json());R(true);if(admin)N(x=>x.startsWith('Vul')?'':x)}catch{R(false);N('Kalender niet bereikbaar. Probeer opnieuw.')}
 }
 useEffect(()=>{const q=new URLSearchParams(location.search),s=q.get('start')||'',e=q.get('end')||''
 if(!isNaN(Date.parse(s))&&s>=today&&/^\d{4}-\d\d-\d\d$/.test(s)){M(s.slice(0,7));S(s);if(e>s&&/^\d{4}-\d\d-\d\d$/.test(e))E(e)}
 if(['1','2','3','4'].includes(q.get('n')||''))C(q.get('n')!)
 load();const t=setInterval(load,30000);return()=>clearInterval(t)},[key])
 async function send(action:string,data={}){
 B(true);N('')
 try{const r=await fetch('/api',{method:'POST',headers:{...(admin?{authorization:key}:{}),'Content-Type':'application/json'},body:JSON.stringify({action,start,end,n:count,...data})})
 if(r.ok){N(admin?'Kalender bijgewerkt.':'Aanvraag ontvangen! We nemen per e-mail contact op. Je reservatie is pas definitief na ontvangst van het voorschot.');S('');E('')}
 else N(r.status===409?'Deze periode is inmiddels bezet. Kies andere data.':'Controleer de gegevens en probeer opnieuw.')
 await load()}catch{N('Verbinding mislukt. Controleer of je aanvraag is aangekomen.')}finally{B(false)}
 }
 const first=new Date((month||today.slice(0,7))+'-01T00:00Z'),day=(n:number)=>iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),n))),move=(n:number)=>M(iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1))).slice(0,7))
 const clash=(s:string,e:string)=>rows.some(r=>r.status!=='Nieuw'&&r.start<e&&r.end>s)
 const conflict=start&&end&&clash(start,end)
 return <><p role="status">{notice}</p>{!ready?admin?<form onSubmit={e=>{e.preventDefault();N('');K(String(new FormData(e.currentTarget).get('code')).trim())}}><label>Beheercode <input name="code" type="password" required/></label> <button className="cta">Aanmelden</button></form>:null:<><div className="split"><div><div className="line"><button aria-label="Vorige maand" disabled={day(1).slice(0,7)<=today.slice(0,7)} onClick={()=>move(-1)}><ChevronLeft/></button><strong>{first.toLocaleDateString('nl-BE',{month:'long',year:'numeric',timeZone:'UTC'})}</strong><button aria-label="Volgende maand" onClick={()=>move(1)}><ChevronRight/></button></div>
<div className="cal">{'Ma Di Wo Do Vr Za Zo'.split(' ').map(x=><small key={x}>{x}</small>)}{Array.from({length:31},(_,i)=>{const d=day(i+1),taken=clash(d,day(i+2)),out=start&&!end&&d>start&&!clash(start,d)
return d.slice(0,7)===day(1).slice(0,7)&&<button key={d} style={{gridColumnStart:i?undefined:(first.getUTCDay()+6)%7+1}} className={d===start||d===end?'chosen':taken?'taken':d>start&&d<end?'range':''} disabled={d<today||taken&&!out} onClick={()=>{N('');if(out)E(d);else{S(d);E('')}}}>{i+1}</button>})}</div><p>Groen · op aanvraag &nbsp; / &nbsp; Roze · bezet</p>Kies eerst je aankomst en daarna je vertrek. Op de eerste bezette dag kan je nog uitchecken.</div>
<form onSubmit={e=>{e.preventDefault();send(admin?'block':'request',Object.fromEntries(new FormData(e.currentTarget)))}}><strong>{fmt(start)} → {fmt(end)}</strong>
<p>{conflict?'Deze periode is bezet.':end?((Date.parse(end)-Date.parse(start))/86400000)+' nachten':'Kies je data'}</p>
{!admin&&<><label>Gasten<select value={count} onChange={e=>C(e.target.value)}>{[1,2,3,4].map(x=><option key={x}>{x}</option>)}</select></label><label>Naam<input name="name" required maxLength={100}/></label><label>E-mail<input type="email" name="email" required maxLength={200}/></label><label>Je vraag (optioneel)<textarea name="msg" maxLength={800}/></label><p>Vrijblijvend · <a href="/prijzen">Weekprijzen 2026</a> · Andere jaren op aanvraag. <a href="/privacy">Privacy</a></p></>}
<button className="cta" disabled={busy||!start||!end||!!conflict}>{admin?'Blokkeer periode':'Verstuur aanvraag'} →</button><div role="status">{notice}</div></form></div>
{admin&&<><h2>Aanvragen en verblijven</h2><p>Bevestig na ontvangst van het voorschot. Mail de gast zelf over je beslissing.</p>{!rows.length&&'Nog geen aanvragen.'}{rows.map(r=>{const a=JSON.parse(r.info);return <article key={r.id}><b>{r.status} · {fmt(r.start)} – {fmt(r.end)}</b><p>{a.name} {a.n&&' · '+a.n+' gasten'} · {new Date(r.created).toLocaleString('nl-BE')}</p><a href={'mailto:'+a.email}>{a.email}</a><p>{a.msg}</p>{r.status==='Nieuw'&&<button className="cta" disabled={busy} onClick={()=>send('accept',{id:r.id})}>Bevestig</button>} <button style={{borderRadius:8,padding:12,textDecoration:"underline"}} disabled={busy} onClick={()=>confirm('Verwijderen en eventuele blokkering opheffen?')&&send('delete',{id:r.id})}>Verwijder</button></article>})}</>}</>}</>
}
