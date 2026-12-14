'use client'
import {Features,Prices,Places} from './details'
import {useState,useEffect,useRef} from 'react'
import {CalendarDays,UsersRound,ArrowRight,ArrowLeft,MapPin,Menu,X,Sun,Phone,Mail,Images} from 'lucide-react'
import Calendar from './calendar'
const pages:Record<string,string>={'':'Home',appartement:'Het appartement',fotos:"Foto’s",omgeving:'Omgeving',prijzen:'Prijzen',contact:'Contact',beschikbaarheid:'Beschikbaarheid',beheer:'Beheer',privacy:'Privacybeleid'}
const fb='https://www.facebook.com/profile.php?id=61591450533141'
const map=(x:string)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x+' Orihuela Costa Spanje')
const groups:Record<string,number[]>={'Binnen':[63,50,51,64,40,6,49,67,1,2,3,4,5,7,8,9,10,11,12,13,19,20,21,22,24,25,28,29,30,31,33,35,41,44,45,52,55,56,58,59,60,65,68],'Buiten':[54,26,47,38,61,57,62,66,14,18,23,27,32,34,36,43,53],'Omgeving':[46,39,42,37,48],'Casa Maëlys':[16,15,17]}
const slides=[54,47,63,46,48]
function Gallery(){
 const [g,G]=useState('Alles'),[i,I]=useState(0),d=useRef<HTMLDialogElement>(null)
 const list=groups[g]||Object.values(groups).flat(),next=(n:number)=>I((i+n+list.length)%list.length)
 return <><div className="filters">{['Alles',...Object.keys(groups)].map(x=><button key={x} className={x===g?'active':''} onClick={()=>{G(x);I(0)}}>{x}</button>)}</div><div className="grid">{list.map((x,j)=><button key={x} onClick={()=>{I(j);d.current?.showModal()}}><img loading="lazy" src={'/'+x+'.webp'} alt={Object.keys(groups).find(k=>groups[k].includes(x))+' · foto '+(j+1)}/></button>)}</div><dialog ref={d} onKeyDown={e=>{if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}}><img src={'/'+list[i]+'.webp'} alt="Casa Maëlys del Sol"/><div className="line"><button onClick={()=>next(-1)} aria-label="Vorige"><ArrowLeft/></button>{i+1} / {list.length}<button onClick={()=>next(1)} aria-label="Volgende"><ArrowRight/></button><button onClick={()=>d.current?.close()} aria-label="Sluiten"><X/></button></div></dialog></>
}
const contact=<div className="links"><a href="tel:+32468599697"><Phone/> +32 468 59 96 97</a><a href="mailto:Casamaelysdelsol@gmail.com"><Mail/> Casamaelysdelsol@gmail.com</a><a href={fb}>Facebook · Casa Maelys ↗</a><a href={map('Valentino Golf Villamartín')}><MapPin/> Valentino Golf · Villamartín, Orihuela Costa ↗</a></div>
const rules=<><h2>Goed om te weten</h2><p>Maximaal 4 personen. Binnen roken, feesten en huisdieren zijn niet toegestaan.</p><p>Inchecken vanaf 14 uur, uitchecken vóór 10 uur. Andere uren zijn mogelijk in overleg, afhankelijk van de beschikbaarheid.</p></>
export default function Site({p}:{p:string}){
 const [menu,U]=useState(false),[i,I]=useState(0),[s,S]=useState('')
 useEffect(()=>{document.title=pages[p]+' | Casa Maëlys del Sol'},[p])
 useEffect(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduce)return
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.06})
 document.querySelectorAll('section,aside,.season,footer,.included,.quote+ p').forEach(el=>{el.classList.add('reveal');io.observe(el)})
 const tick=()=>{const hero=document.querySelector<HTMLElement>('.hero');if(hero)hero.style.setProperty('--shift',Math.min(scrollY*.15,100)+'px')}
 window.addEventListener('scroll',tick,{passive:true})
 return ()=>{io.disconnect();window.removeEventListener('scroll',tick)}
},[])
useEffect(()=>{if(p||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const timer=setTimeout(()=>{if(!document.hidden&&!document.querySelector('.arrows:hover,.arrows:focus-within')&&scrollY<500)I((i+1)%5)},7500)
 return ()=>clearTimeout(timer)},[i])
const book=<a className="cta" href="/beschikbaarheid"><CalendarDays size={19}/> Beschikbaarheid</a>
 return <><header><a href="/"><img src="/logo.webp" alt="Casa Maëlys del Sol"/></a><nav className={menu?'open':''}>{Object.keys(pages).slice(0,6).map(k=><a key={k} className={k===p?'active':''} href={'/'+k}>{pages[k]}</a>)}</nav>{book}<button className="menu" onClick={()=>U(!menu)} aria-label="Menu" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>
{!p&&<><div className="intro"><i/><img src="/logo.webp" alt=""/></div><div className="hero">{slides.map((slide,j)=><img key={slide} className={'scene '+(j===i?'current':'')} fetchPriority={j===0?'high':'low'} src={'/'+slide+'.webp'} alt={j===i?['Het terras','Zwembad','Woonkamer','Aan zee','Kustpad'][j]:''}/>)}<div className="copy"><small><MapPin size={17}/> Villamartín · Orihuela Costa</small><h1>Casa Maëlys<br/><em>del Sol</em></h1><p>Een eigen terras in de zon, op wandelafstand van Villamartín Plaza.</p><a href="/appartement">Ontdek het appartement <ArrowRight size={19}/></a></div><div className="arrows"><button aria-label="Vorige foto" onClick={()=>I((i+4)%5)}><ArrowLeft/></button><span>{["Het terras","Zwembad","Binnen","Aan zee","Kustpad"][i]} <b>0{i+1} / 05</b></span><button aria-label="Volgende foto" onClick={()=>I((i+1)%5)}><ArrowRight/></button></div>
<form action="/beschikbaarheid" className="bar">{['Aankomst','Vertrek'].map((l,j)=><label key={l}><CalendarDays/><span>{l}<input type="date" name={j?'end':'start'} min={j&&s?s:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})} onChange={e=>!j&&S(e.target.value)} onClick={e=>{try{e.currentTarget.showPicker()}catch{}}}/></span></label>)}<label><UsersRound/><span>Gasten<select name="n" defaultValue="2">{[1,2,3,4].map(x=><option key={x} value={x}>{x} {x===1?'gast':'gasten'}</option>)}</select></span></label><button className="cta">Bekijk beschikbaarheid <ArrowRight size={19}/></button></form></div></>}
<main className={p?'':'home'}>{p&&<><small><Sun/> Casa Maëlys del Sol</small><h1>{pages[p]}</h1></>}
{(!p||p==='appartement')&&<Features/>}{(!p||p==='appartement')&&<section className="split"><img src="/26.webp" alt="Ontbijt op het terras"/><div><small>Valentino Golf · Villamartín</small><h2>Ontbijten <em>in de zon</em></h2><p>Schuif de terrasdeur open en zet de koffie buiten op tafel. Met drie ruime terrassen en tuintjes kies je zelf waar je de dag begint.</p><p>Ons gelijkvloerse vakantieappartement in Orihuela Costa heeft twee slaapkamers en twee badkamers. Er is plaats voor vier, met drie zwembaden, padel en petanque op het domein.</p><a className="cta" href="/fotos"><Images size={18}/> Bekijk de foto’s</a></div></section>}
{!p&&<section className="split"><div><h2>Van de plaza naar zee</h2><p>Wandel naar Villamartín Plaza voor een terrasje of neem je strandtas mee naar La Zenia.</p><a href="/omgeving">Verken de omgeving →</a><h2>Vanaf €450 per week</h2><p>Laagseizoen 2026 · exclusief €90 eindschoonmaak en €300 waarborg.</p><a href="/prijzen">Alle prijzen en voorwaarden →</a></div><img src="/39.webp" alt="Wandelpad langs zee"/></section>}
{p==='appartement'&&<><section className="split"><div><h2>Binnen in de casa</h2><p>Een zithoek met televisie, een eettafel en een ingerichte keuken met oven, magnetron en koelkast. In de grote berging is plek voor je strandspullen.</p><p>Wifi, airconditioning, gebruik van de zwembaden en ondergrondse parkeerplaats 75 zijn inbegrepen.</p>{rules}</div><img src="/63.webp" alt="Zithoek en eetkamer"/></section><div className="grid">{[40,49,47].map(n=><img key={n} src={'/'+n+'.webp'} alt="Appartement en zwembad"/>)}</div></>}
{p==='fotos'&&<Gallery/>}
{p==='omgeving'&&<Places/>}
{p==='prijzen'&&<><Prices/>{rules}</>}
{p==='contact'&&<section className="split"><div><h2>Een vraag over je verblijf?</h2><p>Bel of schrijf ons gerust. Vermeld je reisdata en met hoeveel personen je komt.</p>{contact}</div><img src="/26.webp" alt="Ontbijt op het terras"/></section>}
{p==='privacy'&&<section><h2>Je verblijfsaanvraag</h2><p>De verhuurder van Casa Maëlys del Sol gebruikt je naam, e-mailadres, reisdata, aantal gasten en eventuele opmerkingen om je vraag te beantwoorden en je verblijf te regelen. Dit gebeurt op jouw verzoek ter voorbereiding en uitvoering van de huurovereenkomst. Zonder contactgegevens kunnen we je aanvraag niet opvolgen.</p><p>Alleen de beheerders zien de aanvragen. De kalender toont uitsluitend bezette periodes. De technische verwerking verloopt via Cloudflare. We bewaren aanvragen zolang nodig voor opvolging en afhandeling van je verblijf, en langer wanneer een wettelijke bewaarplicht geldt.</p><h2>Externe diensten</h2><p>Deze website plaatst zelf geen advertentiecookies. De hosting kan noodzakelijke cookies gebruiken voor toegang en beveiliging. Facebook en Google Maps hanteren hun eigen privacybeleid zodra je hun links opent.</p><h2>Je rechten</h2><p>Neem contact op voor inzage, correctie, verwijdering, beperking, overdracht of bezwaar. Je kan ook een klacht indienen bij je lokale toezichthouder of de Spaanse gegevensbeschermingsautoriteit <a href="https://www.aepd.es/">AEPD</a>.</p>{contact}</section>}
{['beheer','beschikbaarheid'].includes(p)?<><p>De kalender toont de ingevoerde reservaties. Neem voor de actuele beschikbaarheid ook <a href="/contact">contact</a> met ons op.</p><Calendar admin={p==="beheer"}/></>:<center><h2>Zon, zee, rust <em>&amp; herinneringen voor het leven.</em></h2>{book}</center>}</main>
<footer><div><h2>Casa Maëlys <em>del Sol</em></h2>{contact}</div><div className="links"><a href="/prijzen">Prijzen & huisregels</a><a href="/privacy">Privacybeleid</a><a href="/beheer">Beheer</a><a className="maker" href="https://marleo.tech"><Sun/><img src="/marleo.svg" alt=""/><span>marleo<span className="gt">.tech</span></span></a></div></footer></>
}
