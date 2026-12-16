import {locale,tr} from './locale'
import {validPhone} from './phone.js'
import TripCost from './tripcost'
import {minStay} from './pricing.js'
import Arrival from './arrival'
import {cfg,preview,paint,read} from './content'
'use client'
import {useEffect,useState,useRef} from 'react'
import {Dates,Guests,clash,nights,short} from './stay'
const valid=(s:string)=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
const fmt=(s:string)=>s?s.split('-').reverse().join('/'):'—'
export default function Calendar({admin}:{admin:boolean}){
 const minimum=admin?1:minStay(cfg)
 const [rows,set]=useState<any[]>([]),[ready,R]=useState(false),[notice,N]=useState(''),[month,M]=useState(''),[start,S]=useState(''),[end,E]=useState(''),[busy,B]=useState(false),[count,C]=useState('2')
 const [done,D]=useState(false),[key,K]=useState('');const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})
 async function load(){
 try{const r=await fetch('/api'+(admin?'?beheer':''),{headers:admin?{authorization:key}:{}})
 if(!r.ok){if(r.status===403)R(false);N(r.status===403?'Vul je persoonlijke beheercode in.':'Kalender niet bereikbaar.');return}
 set(await r.json());R(true);N(x=>/^(Vul|Kalender niet bereikbaar)/.test(x)?'':x)}catch{N('Kalender niet bereikbaar. Probeer opnieuw.')}
 }
 useEffect(()=>{const q=new URLSearchParams(location.search),s=q.get('start')||'',e=q.get('end')||''
 if(valid(s)&&s>=today){M(s.slice(0,7));S(s);if(e>s&&valid(e)&&nights(s,e)>=minimum)E(e)}
 if(['1','2','3','4'].includes(q.get('n')||''))C(q.get('n')!)
 load();const t=setInterval(load,30000);return()=>clearInterval(t)},[key])
 async function send(action:string,data={}){
 B(true);N('')
 try{const r=await fetch('/api',{method:'POST',headers:{...(admin?{authorization:key}:{}),'Content-Type':'application/json'},body:JSON.stringify({action,start,end,n:count,...data})})
 if(r.ok){if(!admin){D(true);window.scrollTo(0,0);return}N(admin?'Kalender bijgewerkt.':'Aanvraag ontvangen! We nemen per e-mail contact op. Je reservatie is pas definitief na ondertekening van de overeenkomst en ontvangst van de waarborg.');S('');E('')}
 else if(r.status===422){
 const data=await r.json()
 if(data.minNights){cfg.minNights=data.minNights;S('');E('');N(tr('Minimumverblijf')+' · '+data.minNights+' '+tr('nachten'))}
 else N('Controleer de gegevens en probeer opnieuw.')
 }
 else N(r.status===409?'Deze periode is inmiddels bezet. Kies andere data.':'Controleer de gegevens en probeer opnieuw.')
 await load()}catch{N('Verbinding mislukt. Controleer of je aanvraag is aangekomen.')}finally{B(false)}
 }
 const jumped=useRef(false)
 useEffect(()=>{
 if(ready&&!admin&&!jumped.current){
 jumped.current=true
 if(start&&end&&location.search.includes('end=')&&matchMedia('(max-width:970px)').matches&&!clash(rows,start,end)){
 const frame=requestAnimationFrame(()=>document.querySelector('.reservation form')?.scrollIntoView({block:'start'}))
 return ()=>cancelAnimationFrame(frame)
 }
 }
 },[ready])
 const conflict=start&&end&&clash(rows,start,end)
 const length=end?nights(start,end):0
 if(done)return <section className="receipt" role="status"><small>Aanvraag ontvangen</small><h2>Bedankt voor je aanvraag!</h2><p>{short(start)} – {short(end)} · {count} {count==='1'?'gast':'gasten'}</p><p>We nemen per e-mail contact met je op. Na goedkeuring ontvang je de betaalgegevens.</p><TripCost start={start} end={end}/><Arrival/><a className="under" href="/">Terug naar de startpagina</a></section>
 return <><p role="status">{notice}</p>{!ready?admin?<form onSubmit={e=>{e.preventDefault();N('');const v=String(new FormData(e.currentTarget).get('code')).trim();if(v===key)load();else K(v)}}><label>Beheercode <input name="code" type="password" required/></label> <button className="cta">Aanmelden</button></form>:<p>{notice?'':'Kalender laden…'}</p>:<><div className="split reservation"><div><h2>{admin?'Periode blokkeren':'1. Je reisdata'}</h2><Dates rows={rows} start={start} end={end} S={S} E={E} month={month} M={M} clear={()=>N('')}/>
<p className="fine">Een groene dag kun je aanvragen. Je mag vertrekken op de eerste dag van een bezette periode.</p>
{!admin&&<div className="counter"><b>Aantal gasten</b><Guests n={count} change={C}/></div>}</div>
<form onSubmit={e=>{e.preventDefault();send(admin?'block':'request',Object.fromEntries(new FormData(e.currentTarget)))}}>
<h2>{admin?'Je selectie':'2. Je aanvraag'}</h2>
{!admin&&<button type="button" className="editStay" onClick={()=>document.querySelector('.reservation')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>Reisdata of gasten wijzigen</button>}<div className="recap"><div>Aankomst<b>{short(start)}</b></div><div>Vertrek<b>{short(end)}</b></div></div>
<p role="status">{conflict?'Deze periode is bezet. Kies nieuwe data.':end?length+(length===1?tr(' nacht'):tr(' nachten'))+(admin?'':' · '+count+(count==='1'?tr(' gast'):tr(' gasten'))):start?'Kies nog je vertrekdag.':'Kies eerst je aankomstdag.'}</p>
{!admin&&<>{end&&<TripCost start={start} end={end} blocked={conflict}/>}<label>Volledige naam<input name="name" autoComplete="name" placeholder="Voor- en achternaam" required maxLength={100}/></label>
<label>E-mailadres<input type="email" name="email" autoComplete="email" placeholder="naam@voorbeeld.be" required maxLength={200}/></label>
<label>Telefoonnummer (verplicht)<input type="tel" inputMode="tel" name="phone" autoComplete="tel" placeholder="+32 470 12 34 56" required maxLength={40} onInput={e=>{const el=e.currentTarget;el.setCustomValidity(!el.value||validPhone(el.value)?'':tr('Vul een geldig telefoonnummer in, bijvoorbeeld +32 470 12 34 56.'))}}/></label>
<label>Vraag of opmerking (optioneel)<textarea rows={2} name="msg" maxLength={800}/></label>
<p className="fine"><a href="/prijzen" target="_blank" rel="noopener">Weekprijzen {cfg.year}</a> · Andere jaren op aanvraag. Na goedkeuring betaal je meteen een terugbetaalbare waarborg van €{cfg.bond} tot en met 28 nachten of €{cfg.longBond} vanaf 29 nachten. De volledige huurprijs blijft verschuldigd. De eindschoonmaak (€{cfg.clean}) betaal je apart ter plaatse aan de sleutelbeheerder (keyholder). <a href="/privacy" target="_blank" rel="noopener">Privacy</a></p></>}
<button className="cta" disabled={busy||!start||!end||length<minimum||!!conflict}>{busy?'Even geduld…':admin?'Blokkeer periode':'Verstuur aanvraag'}</button>
{!admin&&<p className="fine">Je betaalt nu niets. Wacht op de mail met betaalgegevens. Na ondertekening en ontvangst van de waarborg bevestigen we je boeking definitief.</p>}<div role="status">{notice}</div></form></div>
{admin&&<><h2>Aanvragen en verblijven</h2><p>Bevestig de boeking om de betaalgegevens te versturen.</p>{!rows.length&&'Nog geen aanvragen.'}{rows.map(r=>{const a=JSON.parse(r.info);return <article key={r.id}><b>{r.status} · {fmt(r.start)} – {fmt(r.end)}</b><p>{a.name} {a.n&&' · '+a.n+' gasten'} · {new Date(r.created).toLocaleString(locale())}</p><a href={'mailto:'+a.email}>{a.email}</a><p>{a.msg}</p>{r.status==='Nieuw'&&<button className="cta" disabled={busy} onClick={()=>send('accept',{id:r.id})}>Bevestig</button>} <button style={{borderRadius:8,padding:12,textDecoration:"underline"}} disabled={busy} onClick={()=>confirm('Verwijderen en eventuele blokkering opheffen?')&&send('delete',{id:r.id})}>Verwijder</button></article>})}</>}</>}</>
}


