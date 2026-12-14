'use client'
import {Photo,labels,useFrames,large} from './photo'
import {Features,Prices,Places} from './details'
import {useState,useEffect,useRef} from 'react'
import {CalendarDays,UsersRound,MapPin,Menu,X,Sun,Phone,Mail,Images,Pause,Play} from 'lucide-react'
import Stay from './stay'
import Calendar from './calendar'
const pages:Record<string,string>={'':'Home',appartement:'Het appartement',fotos:"Foto’s",omgeving:'Omgeving',prijzen:'Prijzen',contact:'Contact',beschikbaarheid:'Beschikbaarheid',beheer:'Beheer',privacy:'Privacybeleid'}
const fb='https://www.facebook.com/profile.php?id=61591450533141'
const map=(x:string)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x+' Orihuela Costa Spanje')
const groups:Record<string,number[]>={"Binnen":[63,50,51,7,40,6,49,67,3,4,8,9,10,11,13,19,20,24,30,44,52,58,59],"Buiten":[14,26,61,36,43],"Omgeving":[46,39,42,37,48]}
const slides=[61,63,50,14,39]
const all=Object.values(groups).flat()
function Collection({list}:{list:number[]}){
 const d=useRef<HTMLDialogElement>(null),touch=useRef(0),[open,O]=useState(false)
 const {index,go,move,src,error}=useFrames(list,open)
 return <><div className="grid">{list.map((x,j)=><button key={x} onClick={()=>{go(j);O(true);d.current?.showModal()}}><Photo id={x} layout="(max-width:760px) 44vw, 29vw" early={j<4}/></button>)}</div>
 <dialog className="viewer" ref={d} aria-label="Fotogalerij" onClose={()=>O(false)} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
 <div className="largeView" onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>45)move(dx<0?1:-1)}}>
 {src?<img src={src} alt={labels[list[index]]}/>:!error&&'Foto laden…'}{error&&<p>Deze foto kon niet laden. Kies een andere foto.</p>}</div>
 <div className="line"><button onClick={()=>move(-1)}>Vorige</button><span aria-live="polite">{index+1} / {list.length}</span><button onClick={()=>move(1)}>Volgende</button><button onClick={()=>d.current?.close()} aria-label="Sluiten"><X/></button></div></dialog></>
}
function Gallery(){
 const [g,G]=useState('Alles')
 return <><div className="filters">{['Alles',...Object.keys(groups)].map(x=><button key={x} aria-pressed={x===g} className={x===g?'active':''} onClick={()=>G(x)}>{x}</button>)}</div><Collection key={g} list={groups[g]||all}/></>
}
const contact=<div className="links"><a href="tel:+32468599697"><Phone/> +32 468 59 96 97</a><a href="mailto:Casamaelysdelsol@gmail.com"><Mail/> Casamaelysdelsol@gmail.com</a><a href={fb}><span className="fb" aria-hidden="true">f</span>Facebook · Casa Maelys</a><a href={map('Valentino Golf Villamartín')}><MapPin/> Valentino Golf · Villamartín, Orihuela Costa</a></div>
const rules=<><h2>Goed om te weten</h2><p>Maximaal 4 personen. Binnen roken, feesten en huisdieren zijn niet toegestaan.</p><p>Inchecken vanaf 14 uur, uitchecken vóór 10 uur. Andere uren zijn mogelijk in overleg, afhankelijk van de beschikbaarheid.</p></>

function Horizon(){
 return <svg className="horizon" viewBox="0 0 170 100" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
 {Array.from({length:25},(_,j)=><path key={j} d={'M85 34V'+(j%2?16:4)} transform={'rotate('+(j*7.5-90)+' 85 81)'}/>)}
 <path d="M47 80a38 38 0 0 1 76 0" fill="currentColor"/>
 <path d="M11 83Q29 76 47 83T83 83T119 83T155 83M32 93Q45 87 58 93T84 93T110 93T136 93"/></svg>
}
function Album(){
 const {index:i,move,go:I,src,error}=useFrames(slides)
 const [paused,P]=useState(false),start=useRef(0)
 const [last,L]=useState(large(slides[0]))
 useEffect(()=>{if(!src)return;const t=setTimeout(()=>L(src),760);return()=>clearTimeout(t)},[src])
 const titles=['Het zonneterras','De woonkamer','De zithoek','Het terras','De kust van Orihuela']

 useEffect(()=>{if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const timer=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight)move(1)},7200)
 return ()=>clearInterval(timer)},[paused,i])
 return <figure className="album" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-start.current;if(Math.abs(d)>45)move(d<0?1:-1)}}>
 <div className="window"><img className="on" src={last} alt="" fetchPriority="high"/><img key={i} className="on fadephoto" src={src||last} alt={titles[i]} fetchPriority="high"/>
 <div className="slideNav"><button className="toggle" aria-label={paused?'Afspelen':'Pauzeren'} onClick={()=>P(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>{slides.map((x,j)=><button className="dot" key={x} aria-label={titles[j]} aria-pressed={i===j} onClick={()=>{P(true);I(j)}}/>)}</div></div>
 <figcaption>{error?'Foto niet beschikbaar':titles[i]}</figcaption></figure>
}
export default function Site({p}:{p:string}){
 const [menu,U]=useState(false)
 const book=<a className="cta" href="/beschikbaarheid"><CalendarDays size={18}/> Beschikbaarheid</a>
 useEffect(()=>{
 document.title=pages[p]+' | Casa Maëlys del Sol'
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'})
 document.querySelectorAll('section,aside,.next,.photoBand,footer,.included').forEach(el=>{el.classList.add('reveal');io.observe(el)})
 const close=(e:KeyboardEvent)=>{if(e.key==='Escape')U(false)}
 addEventListener('keydown',close)
 return ()=>{io.disconnect();removeEventListener('keydown',close)}
 },[p])

 return <><header id="top" className={!p?"over":""}><a href="/"><img src="/beelden/casa.webp" alt="Casa Maëlys del Sol"/></a><nav onClick={()=>U(false)} className={menu?'open':''}>{Object.keys(pages).slice(0,6).map(k=><a key={k} aria-current={k===p?"page":undefined} className={k===p?'active':''} href={'/'+k}>{pages[k]}</a>)}</nav>{book}<button className="menu" onClick={()=>U(!menu)} aria-label="Menu" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>

{!p&&<><div className="cover"><div className="type"><small><MapPin size={16}/> Villamartín &nbsp;·&nbsp; Orihuela Costa</small>
<h1>Casa Maëlys<br/><em>del Sol</em></h1>
<p>Vakantieappartement voor vier aan de Costa Blanca</p>
<div className="actions"><a className="under" href="/fotos"><Images size={18}/> Bekijk alle foto’s</a></div>
</div><Album/></div><Stay/></>}
<main className={p||'home'}>{p&&<div className="heading"><small>Casa Maëlys del Sol &nbsp; / &nbsp; Villamartín</small><h1>{pages[p]}</h1><Horizon/></div>}
{!p&&<><Features/><section className="split"><div className="pair"><Photo id={50}/><Photo id={26} layout="24vw"/></div><div><small>01 &nbsp; / &nbsp; De casa</small><h2>De eerste koffie <em>buiten.</em></h2><p>Schuif de deur open en dek de tafel op het terras. Vanaf hier wandel je naar het zwembad of naar Villamartín Plaza. Liever thuisblijven? Achter in de tuin staan de ligstoelen klaar.</p><a className="under" href="/appartement">Ontdek het appartement</a></div></section>
<section className="photoBand"><Photo id={48} layout="90vw"/><div><small>02 &nbsp; / &nbsp; De omgeving</small><h2>Langs de <em>kustlijn</em></h2><a href="/omgeving" className="under">Onze tips in de buurt</a></div></section>
 </>}
{p==='appartement'&&<><Features/>{[
 ['De woonkamer','De eettafel staat tussen de keuken en de zithoek. In de keuken vind je een oven, magnetron en koelkast. De grote berging biedt plek voor je strandspullen.',63,7],
 ['Twee slaapkamers','De twee slaapkamers bieden samen plaats aan vier gasten. Met twee badkamers kan iedereen na het zwemmen meteen onder de douche.',40,6],
 ['Drie terrassen','Ontbijt aan de buitentafel of lees een boek in de loungehoek. Op het domein vind je drie zwembaden, padel en petanque.',61,36]
 ].map(([title,t,a,b],j)=><section className="split" key={j}><div className="pair"><Photo id={Number(a)} early={j===0}/><Photo id={Number(b)} layout="25vw"/></div><div><small>0{j+1} &nbsp; / &nbsp; 03</small><h2>{title}</h2><p>{t}</p><a href="/fotos" className="under">Meer beelden</a></div></section>)}<section className="notes">{rules}<p>Inclusief wifi, airconditioning en ondergrondse parkeerplaats 75.</p></section></>}

{p==='fotos'&&<Gallery/>}
{p==='omgeving'&&<Places/>}
{p==='prijzen'&&<><Prices/>{rules}</>}
{p==='contact'&&<section className="split"><div><h2>Een vraag over je verblijf?</h2><p>Bel of schrijf ons gerust. Vermeld je reisdata en met hoeveel personen je komt.</p>{contact}</div><Photo id={43} early/></section>}
{p==='privacy'&&<section><h2>Je verblijfsaanvraag</h2><p>De verhuurder van Casa Maëlys del Sol gebruikt je naam, e-mailadres, reisdata, aantal gasten en eventuele opmerkingen om je vraag te beantwoorden en je verblijf te regelen. Dit gebeurt op jouw verzoek ter voorbereiding en uitvoering van de huurovereenkomst. Zonder contactgegevens kunnen we je aanvraag niet opvolgen.</p><p>Alleen de beheerders zien de aanvragen. De kalender toont uitsluitend bezette periodes. De technische verwerking verloopt via Cloudflare. We bewaren aanvragen zolang nodig voor opvolging en afhandeling van je verblijf, en langer wanneer een wettelijke bewaarplicht geldt.</p><h2>Externe diensten</h2><p>Deze website plaatst zelf geen advertentiecookies. De hosting kan noodzakelijke cookies gebruiken voor toegang en beveiliging. Facebook en Google Maps hanteren hun eigen privacybeleid zodra je hun links opent.</p><h2>Je rechten</h2><p>Neem contact op voor inzage, correctie, verwijdering, beperking, overdracht of bezwaar. Je kan ook een klacht indienen bij je lokale toezichthouder of de Spaanse gegevensbeschermingsautoriteit <a href="https://www.aepd.es/">AEPD</a>.</p>{contact}</section>}
{['beheer','beschikbaarheid'].includes(p)?<>{!p.includes("beheer")&&<p>Kies je reisdata en stuur ons een vrijblijvende aanvraag. We bevestigen de beschikbaarheid en de prijs per e-mail.</p>}<Calendar admin={p==="beheer"}/></>:<section className="next"><Horizon/><h2>Tot in <em>Villamartín</em></h2>{book}</section>}</main>
<footer><div><h2>Casa Maëlys <em>del Sol</em></h2>{contact}</div><div className="links"><a href="/prijzen">Prijzen & huisregels</a><a href="/privacy">Privacybeleid</a><a href="/beheer">Beheer</a><a href="/?intro=1" data-replay="">Intro opnieuw bekijken</a><a className="maker" href="https://marleo.tech"><Sun/><img src="/marleo.svg" alt=""/><span>marleo<span className="gt">.tech</span></span></a></div></footer></>
}
