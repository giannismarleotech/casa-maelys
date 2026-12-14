'use client'
import {Features,Prices,Places} from './details'
import {useState,useEffect,useRef} from 'react'
import {CalendarDays,UsersRound,ArrowRight,ArrowLeft,MapPin,Menu,X,Sun,Phone,Mail,Images,Pause,Play} from 'lucide-react'
import Calendar from './calendar'
const pages:Record<string,string>={'':'Home',appartement:'Het appartement',fotos:"Foto’s",omgeving:'Omgeving',prijzen:'Prijzen',contact:'Contact',beschikbaarheid:'Beschikbaarheid',beheer:'Beheer',privacy:'Privacybeleid'}
const fb='https://www.facebook.com/profile.php?id=61591450533141'
const map=(x:string)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x+' Orihuela Costa Spanje')
const groups:Record<string,number[]>={"Binnen":[63,50,51,7,40,6,49,67,3,4,8,9,10,11,13,19,20,24,30,44,52,58,59],"Buiten":[14,26,61,36,43],"Omgeving":[46,39,42,37,48]}
const slides=[61,63,40,26,39]
function Gallery(){
 const [g,G]=useState('Alles'),[i,I]=useState(0),d=useRef<HTMLDialogElement>(null)
 const list=groups[g]||Object.values(groups).flat(),next=(n:number)=>I((i+n+list.length)%list.length)
 return <><div className="filters">{['Alles',...Object.keys(groups)].map(x=><button key={x} className={x===g?'active':''} onClick={()=>{G(x);I(0)}}>{x}</button>)}</div><div className="grid" key={g}>{list.map((x,j)=><button key={x} onClick={()=>{I(j);d.current?.showModal()}}><img loading="lazy" src={'/'+x+'.webp'} alt={Object.keys(groups).find(k=>groups[k].includes(x))+' · foto '+(j+1)}/></button>)}</div><dialog ref={d} onKeyDown={e=>{if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}}><img key={i} src={'/'+list[i]+'.webp'} alt="Casa Maëlys del Sol"/><div className="line"><button onClick={()=>next(-1)} aria-label="Vorige"><ArrowLeft/></button>{i+1} / {list.length}<button onClick={()=>next(1)} aria-label="Volgende"><ArrowRight/></button><button onClick={()=>d.current?.close()} aria-label="Sluiten"><X/></button></div></dialog></>
}
const contact=<div className="links"><a href="tel:+32468599697"><Phone/> +32 468 59 96 97</a><a href="mailto:Casamaelysdelsol@gmail.com"><Mail/> Casamaelysdelsol@gmail.com</a><a href={fb}>Facebook · Casa Maelys ↗</a><a href={map('Valentino Golf Villamartín')}><MapPin/> Valentino Golf · Villamartín, Orihuela Costa ↗</a></div>
const rules=<><h2>Goed om te weten</h2><p>Maximaal 4 personen. Binnen roken, feesten en huisdieren zijn niet toegestaan.</p><p>Inchecken vanaf 14 uur, uitchecken vóór 10 uur. Andere uren zijn mogelijk in overleg, afhankelijk van de beschikbaarheid.</p></>

function Horizon(){
 return <svg className="horizon" viewBox="0 0 170 100" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
 {Array.from({length:25},(_,j)=><path key={j} d={'M85 34V'+(j%2?16:4)} transform={'rotate('+(j*7.5-90)+' 85 81)'}/>)}
 <path d="M47 80a38 38 0 0 1 76 0" fill="currentColor"/>
 <path d="M11 83Q29 76 47 83T83 83T119 83T155 83M32 93Q45 87 58 93T84 93T110 93T136 93"/></svg>
}
function Album(){
 const [i,I]=useState(0),[paused,P]=useState(false),start=useRef(0)
 const titles=['Het zonneterras','De woonkamer','De slaapkamer','Ontbijt op het terras','De kust van Orihuela']
 const move=(d:number)=>I(x=>(x+slides.length+d)%slides.length)
 useEffect(()=>{if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const timer=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight)move(1)},7200)
 return ()=>clearInterval(timer)},[paused,i])
 return <figure className="album" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-start.current;if(Math.abs(d)>45)move(d<0?1:-1)}}>
 <div className="window">{slides.map((x,j)=><img src={'/'+x+'.webp'} alt={i===j?titles[j]:''} key={x} className={j===i?'on':''} fetchPriority={j===0?'high':'low'}/>)}
 <div className="controls"><button aria-label="Vorige foto" onClick={()=>move(-1)}><ArrowLeft/></button><button aria-label="Volgende foto" onClick={()=>move(1)}><ArrowRight/></button></div>
 <button className="pause" aria-label={paused?'Afspelen':'Pauzeren'} onClick={()=>P(!paused)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button>
 </div>
 <a href="/fotos" className="stamp" aria-label="Bekijk alle foto's"><svg viewBox="0 0 120 120"><defs><path id="ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0"/></defs><text><textPath href="#ring" textLength="285">COSTA BLANCA · VILLAMARTÍN · </textPath></text></svg><Horizon/></a>
 <figcaption><span key={i}>0{i+1} &nbsp; / &nbsp; {titles[i]}</span><div>{slides.map((x,j)=><button key={x} aria-label={titles[j]} className={i===j?'on':''} onClick={()=>I(j)}/>)}</div></figcaption></figure>
}
function Waves(){return <svg className="waves" viewBox="0 0 1100 90" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:6},(_,i)=><path key={i} d={'M-100 '+(28+8*i)+'q75 -32 150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0'}/>)}</svg>}
export default function Site({p}:{p:string}){
 const [menu,U]=useState(false),[s,S]=useState('')
 const book=<a className="cta" href="/beschikbaarheid"><CalendarDays size={18}/> Beschikbaarheid</a>
 useEffect(()=>{
 document.title=pages[p]+' | Casa Maëlys del Sol'
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'})
 document.querySelectorAll('section,aside,.next,.photoBand,footer,.included').forEach(el=>{el.classList.add('reveal');io.observe(el)})
 const close=(e:KeyboardEvent)=>{if(e.key==='Escape')U(false)}
 addEventListener('keydown',close)
 return ()=>{io.disconnect();removeEventListener('keydown',close)}
 },[p])

 return <><header id="top"><a href="/"><img src="/logo.webp" alt="Casa Maëlys del Sol"/></a><nav onClick={()=>U(false)} className={menu?'open':''}>{Object.keys(pages).slice(0,6).map(k=><a key={k} className={k===p?'active':''} href={'/'+k}>{pages[k]}</a>)}</nav>{book}<button className="menu" onClick={()=>U(!menu)} aria-label="Menu" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>

{!p&&<><div className="cover"><div className="type"><small><MapPin size={16}/> Villamartín &nbsp;·&nbsp; Orihuela Costa</small>
<h1>Casa Maëlys<br/><em>del Sol</em></h1>
<p>Een gelijkvloers vakantieappartement voor vier aan de Costa Blanca. Volg de zon van het ene terras naar het andere.</p>
<div className="actions"><a className="cta" href="/appartement">Binnenkijken <ArrowRight/></a><a href="/fotos" className="under">Alle foto’s</a></div>
</div><Album/><Waves/></div></>}
<main className={p||'home'}>{p&&<div className="heading"><small>Casa Maëlys del Sol &nbsp; / &nbsp; Villamartín</small><h1>{pages[p]}</h1><Horizon/></div>}
{!p&&<><Features/><section className="split"><div className="pair"><img src="/50.webp" alt="De zithoek"/><img src="/26.webp" alt="Ontbijt op het terras"/></div><div><small>01 &nbsp; / &nbsp; De casa</small><h2>De eerste koffie <em>buiten.</em></h2><p>Schuif de deur open en dek de tafel op het terras. Vanaf hier wandel je naar het zwembad of naar Villamartín Plaza. Liever thuisblijven? Achter in de tuin staan de ligstoelen klaar.</p><a className="under" href="/appartement">Ontdek het appartement <ArrowRight/></a></div></section>
<section className="photoBand"><img src="/48.webp" alt="Kustpad langs de Middellandse Zee"/><div><small>02 &nbsp; / &nbsp; De omgeving</small><h2>Langs de <em>kustlijn</em></h2><a href="/omgeving" className="under">Onze tips in de buurt <ArrowRight/></a></div></section>
<section className="dates"><small>03 &nbsp; / &nbsp; Plan je verblijf</small><h2>Wanneer kom je <em>naar de zon?</em></h2>
<form action="/beschikbaarheid" className="bar">{['Aankomst','Vertrek'].map((l,j)=><label key={l}><CalendarDays/><span>{l}<input type="date" name={j?'end':'start'} min={j&&s?s:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})} onChange={e=>!j&&S(e.target.value)} onClick={e=>{try{e.currentTarget.showPicker()}catch{}}}/></span></label>)}<label><UsersRound/><span>Gasten<select name="n" defaultValue="2">{[1,2,3,4].map(x=><option key={x} value={x}>{x} {x===1?'gast':'gasten'}</option>)}</select></span></label><button className="cta">Bekijk beschikbaarheid <ArrowRight size={19}/></button></form><p>Vanaf €450 per week in het laagseizoen van 2026, exclusief schoonmaak en waarborg. <a href="/prijzen">Alle tarieven</a></p></section></>}

{p==='appartement'&&<><Features/>{[
 ['De woonkamer','De eettafel staat tussen de keuken en de zithoek. In de keuken vind je een oven, magnetron en koelkast. De grote berging biedt plek voor je strandspullen.',63,7],
 ['Twee slaapkamers','De twee slaapkamers bieden samen plaats aan vier gasten. Met twee badkamers kan iedereen na het zwemmen meteen onder de douche.',40,6],
 ['Drie terrassen','Ontbijt aan de buitentafel of lees een boek in de loungehoek. Op het domein vind je drie zwembaden, padel en petanque.',61,36]
 ].map(([title,t,a,b],j)=><section className="split" key={j}><div className="pair"><img src={'/'+a+'.webp'} alt={String(title)}/><img src={'/'+b+'.webp'} alt="Detail van het appartement"/></div><div><small>0{j+1} &nbsp; / &nbsp; 03</small><h2>{title}</h2><p>{t}</p><a href="/fotos" className="under">Meer beelden <ArrowRight/></a></div></section>)}<section className="notes">{rules}<p>Inclusief wifi, airconditioning en ondergrondse parkeerplaats 75.</p></section></>}

{p==='fotos'&&<Gallery/>}
{p==='omgeving'&&<Places/>}
{p==='prijzen'&&<><Prices/>{rules}</>}
{p==='contact'&&<section className="split"><div><h2>Een vraag over je verblijf?</h2><p>Bel of schrijf ons gerust. Vermeld je reisdata en met hoeveel personen je komt.</p>{contact}</div><img src="/43.webp" alt="Palmboom bij het terras"/></section>}
{p==='privacy'&&<section><h2>Je verblijfsaanvraag</h2><p>De verhuurder van Casa Maëlys del Sol gebruikt je naam, e-mailadres, reisdata, aantal gasten en eventuele opmerkingen om je vraag te beantwoorden en je verblijf te regelen. Dit gebeurt op jouw verzoek ter voorbereiding en uitvoering van de huurovereenkomst. Zonder contactgegevens kunnen we je aanvraag niet opvolgen.</p><p>Alleen de beheerders zien de aanvragen. De kalender toont uitsluitend bezette periodes. De technische verwerking verloopt via Cloudflare. We bewaren aanvragen zolang nodig voor opvolging en afhandeling van je verblijf, en langer wanneer een wettelijke bewaarplicht geldt.</p><h2>Externe diensten</h2><p>Deze website plaatst zelf geen advertentiecookies. De hosting kan noodzakelijke cookies gebruiken voor toegang en beveiliging. Facebook en Google Maps hanteren hun eigen privacybeleid zodra je hun links opent.</p><h2>Je rechten</h2><p>Neem contact op voor inzage, correctie, verwijdering, beperking, overdracht of bezwaar. Je kan ook een klacht indienen bij je lokale toezichthouder of de Spaanse gegevensbeschermingsautoriteit <a href="https://www.aepd.es/">AEPD</a>.</p>{contact}</section>}
{['beheer','beschikbaarheid'].includes(p)?<><p>De kalender toont de ingevoerde reservaties. Neem voor de actuele beschikbaarheid ook <a href="/contact">contact</a> met ons op.</p><Calendar admin={p==="beheer"}/></>:<section className="next"><Horizon/><h2>Tot in <em>Villamartín</em></h2>{book}</section>}</main>
<footer><div><h2>Casa Maëlys <em>del Sol</em></h2>{contact}</div><div className="links"><a href="/prijzen">Prijzen & huisregels</a><a href="/privacy">Privacybeleid</a><a href="/beheer">Beheer</a><a href="/?intro=1" data-replay="">Intro opnieuw bekijken</a><a className="maker" href="https://marleo.tech"><Sun/><img src="/marleo.svg" alt=""/><span>marleo<span className="gt">.tech</span></span></a></div></footer></>
}
