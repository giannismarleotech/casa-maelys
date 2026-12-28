import {lang,langs,url} from './locale'
import Guide from './guide-page'
import Terms from './terms'
import Arrival from './arrival'
import {cfg,preview,paint,read} from './content'
'use client'
import {Photo,labels,useFrames,large} from './photo'
import {Features,Prices,Places} from './details'
import {useState,useEffect,useRef,useMemo} from 'react'
import {CalendarDays,UsersRound,MapPin,Menu,X,Sun,Phone,Mail,Images,Pause,Play} from 'lucide-react'
import Contact,{Channels,Chat} from './contact'
import Dashboard from './dashboard'
import Stay from './stay'
import Calendar from './calendar'
const pages:Record<string,string>={'':'Home',appartement:'Het appartement',fotos:"Foto’s",omgeving:'Omgeving',prijzen:'Prijzen',contact:'Contact',beschikbaarheid:'Beschikbaarheid',beheer:'Beheer',privacy:'Privacybeleid',gastengids:'Gastengids'}
const groups:Record<string,number[]>={"Binnen":[63,50,51,7,40,6,49,67,3,4,8,9,10,11,13,19,20,24,30,44,52,58,59],"Buiten":[14,26,61,36,43],"Omgeving":[46,39,42,37,48]}

const all=Object.values(groups).flat()
function Collection({list}:{list:number[]}){
 const d=useRef<HTMLDialogElement>(null),touch=useRef(0),[open,O]=useState(false)
 const {index,go,move,src,error}=useFrames(useMemo(()=>list.map(n=>cfg.photos['fotos|'+n]||n),[list]),open)
 return <><div className="grid">{list.map((x,j)=><button key={x} onClick={()=>{go(j);O(true);d.current?.showModal()}}><Photo id={x} layout="(max-width:760px) 44vw, 29vw" early={j<4}/></button>)}</div>
 <dialog className="viewer" ref={d} aria-label="Fotogalerij" onClose={()=>O(false)} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
 <div className="largeView" onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>45)move(dx<0?1:-1)}}>
 {src?<img src={src} alt={labels[cfg.photos['fotos|'+list[index]]||list[index]]}/>:!error&&'Foto laden…'}{error&&<p>Deze foto kon niet laden. Kies een andere foto.</p>}</div>
 <div className="line"><button onClick={()=>move(-1)}>Vorige</button><span aria-live="polite">{index+1} / {list.length}</span><button onClick={()=>move(1)}>Volgende</button><button onClick={()=>d.current?.close()} aria-label="Sluiten"><X/></button></div></dialog></>
}
function Gallery(){
 const [g,G]=useState('Alles')
 return <><div className="filters">{['Alles',...Object.keys(groups)].map(x=><button key={x} aria-pressed={x===g} className={x===g?'active':''} onClick={()=>G(x)}>{x}</button>)}</div><Collection key={g} list={useMemo(()=>[...((cfg as any).album||[]).filter(x=>g==='Alles'||x.group===g).map(x=>x.id),...(groups[g]||all)],[g])}/></>
}
const contact=<Channels/>
function Inventory(){
const groups=[
 ['Ruime keuken',['Kookplaat, oven en microgolfoven','Koelkast en vaatwasser','Koffiemachine en broodrooster','Keukengerei en eettafel voor vier']],
 ['Wonen en slapen',['2 tv’s en gratis wifi','Airco in elke slaapkamer en in de woonkamer','Een tweepersoonsbed en twee aparte bedden','Een eigen terras bij elke slaapkamer']],
 ['Badkamer en huishouden',['Twee badkamers, elk met een douchebak','Haardroger','Wasmachine, strijkplank en strijkijzer','Stofzuiger en marktkarretje']],
 ['Voor de kleintjes',['Babybed','Babystoel','Babybad']],
 ['Terrassen en berging',['Drie terrassen met loungehoek, eettafel en ligstoelen','Ruime privéberging voor koffers en strandspullen','Ondergrondse privéparkeerplaats 75']],
 ['Op het domein',['Drie zwembaden','Padelplein en petanquebanen','Padelrackets en petanqueballen in de berging','Gezelschapsspelletjes in de tv-kast','Speeltuin en wandelpaden door de tuinen']]
] as const
return <section className="inventory" id="uitrusting"><small>Uitrusting en voorzieningen</small><h2>Wat is er aanwezig?</h2><dl>{groups.map(([title,text])=><div key={title}><dt>{title}</dt><dd><ul>{text.map(item=><li key={item}>{item}</li>)}</ul></dd></div>)}</dl></section>}
function Rules(){return <><h2>Goed om te weten</h2><p>Maximaal 4 personen. Binnen roken en feesten zijn niet toegestaan. Alleen kleine huisdieren zijn welkom na voorafgaand overleg en akkoord van de eigenaar. <a className="under" href="/contact">Bespreek je huisdier met ons</a></p></>}

function Horizon(){
 return <svg className="horizon" viewBox="0 0 170 100" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
 {Array.from({length:25},(_,j)=><path key={j} d={'M85 34V'+(j%2?16:4)} transform={'rotate('+(j*7.5-90)+' 85 81)'}/>)}
 <path d="M47 80a38 38 0 0 1 76 0" fill="currentColor"/>
 <path d="M11 83Q29 76 47 83T83 83T119 83T155 83M32 93Q45 87 58 93T84 93T110 93T136 93"/></svg>
}
function Album(){
 const slides=cfg.slides
 const {index:i,move,go:I,src,error}=useFrames(slides)
 const [paused,P]=useState(preview),start=useRef(0)
 const [last,L]=useState(large(slides[0]))
 useEffect(()=>{if(!src)return;const t=setTimeout(()=>L(src),760);return()=>clearTimeout(t)},[src])
 const titles=slides.map(x=>labels[x])

 useEffect(()=>{if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const timer=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight)move(1)},7200)
 return ()=>clearInterval(timer)},[paused,i])
 return <figure className="album" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-start.current;if(Math.abs(d)>45)move(d<0?1:-1)}}>
 <div className="window"><img className="on" src={last} alt="" fetchPriority="high"/><img key={i} className="on fadephoto" src={src||last} alt={titles[i]} fetchPriority="high"/>
 <div className="slideNav"><button className="toggle" aria-label={paused?'Afspelen':'Pauzeren'} onClick={()=>P(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>{slides.map((x,j)=><button className="dot" key={j} aria-label={titles[j]} aria-pressed={i===j} onClick={()=>{P(true);I(j)}}/>)}</div></div>
 <figcaption>{error?'Foto niet beschikbaar':titles[i]}</figcaption></figure>
}
export default function Site({p}:{p:string}){
 if(p==='beheer')return window===parent?<div className="beheer"><Dashboard/></div>:null
 const [menu,U]=useState(false)
 const book=<a className="cta" href="/beschikbaarheid"><CalendarDays size={18}/> Beschikbaarheid</a>
 useEffect(()=>{

 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'})
 document.querySelectorAll('section,aside,.next,.photoBand,footer,.included').forEach(el=>{el.classList.add('reveal');io.observe(el)})
 const close=(e:KeyboardEvent)=>{if(e.key==='Escape')U(false)}
 addEventListener('keydown',close)
 return ()=>{io.disconnect();removeEventListener('keydown',close)}
 },[p])

 return <><header id="top" className={!p?"over":""}><a href="/"><img src="/beelden/casa.webp" alt="Casa Maëlys del Sol"/></a><nav onClick={()=>U(false)} className={menu?'open':''}>{Object.keys(pages).slice(0,6).map(k=><a key={k} aria-current={k===p?"page":undefined} className={k===p?'active':''} href={'/'+k}>{pages[k]}</a>)}</nav><div className="headActions"><details className="language"><summary aria-label="Nederlands · English · Français · Deutsch">{lang().toUpperCase()} ▾</summary><div>{langs.map((l,i)=><a key={l} lang={l} hrefLang={l} aria-current={l===lang()?'true':undefined} href={url(p,l)+location.search+location.hash}>{['Nederlands','English','Français','Deutsch'][i]}</a>)}</div></details><Chat compact/>{book}</div><button className="menu" onClick={()=>U(!menu)} aria-label="Menu" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>

{!p&&<><div className="cover"><div className="type"><small><MapPin size={16}/> Villamartín &nbsp;·&nbsp; Orihuela Costa</small>
<h1>Casa Maëlys<br/><em>del Sol</em></h1>
<p>Vakantieappartement voor vier in Villamartín, aan de Costa Blanca in Spanje.</p>
<div className="actions"><a className="under" href="/fotos"><Images size={18}/> Bekijk alle foto’s</a></div>
</div><Album/></div><Stay/></>}
<main className={p||'home'}>{p&&p!=='beheer'&&p!=='contact'&&<div className="heading"><small>Casa Maëlys del Sol &nbsp; / &nbsp; Villamartín</small><h1>{pages[p]}</h1><Horizon/></div>}
{!p&&<><Features/><section className="split"><div className="pair"><Photo id={50}/><Photo id={26} layout="24vw"/></div><div><small>01 &nbsp; / &nbsp; De casa</small><h2>Welkom in <em>onze casa</em></h2><p>Ons gelijkvloerse hoekappartement in Villamartín, aan de Orihuela Costa, is ingericht voor vier gasten. Vanuit elke slaapkamer stap je zo je eigen terras op.</p><p>Begin met een ontbijt in de ochtendzon, neem een duik in een van de drie zwembaden en wandel ’s avonds naar Villamartín Plaza voor tapas en livemuziek.</p><a className="under" href="/appartement">Ontdek het appartement</a></div></section>
<section className="photoBand"><Photo id={48} layout="90vw"/><div><small>02 &nbsp; / &nbsp; De omgeving</small><h2>Langs de <em>kustlijn</em></h2><a href="/omgeving" className="under">Onze tips in de buurt</a></div></section>
 </>}
{p==='appartement'&&<><Features/><Arrival/>{[
 ['Licht en ruimte','De lichte woonkamer, de gezellige zithoek en de volledig uitgeruste keuken vormen één open leefruimte. Aan de eettafel is plek voor vier. In de keuken vind je onder meer een oven, magnetron en koelkast.',63,7],
 ['Twee slaapkamers','Beide ruime slaapkamers hebben rechtstreeks toegang tot een eigen terras. Met twee moderne badkamers heeft iedereen de ruimte om zich na een stranddag klaar te maken voor de avond.',40,6],
 ['Drie terrassen','Op de drie ruime terrassen kies je de hele dag tussen zon en schaduw. Ontbijt in de ochtendzon, lees een boek in de loungehoek of blijf op een lange zomeravond gezellig buiten tafelen met een glas wijn.',61,36]
 ].map(([title,t,a,b],j)=><section className="split" key={j}><div className="pair"><Photo id={Number(a)} early={j===0}/><Photo id={Number(b)} layout="25vw"/></div><div><small>0{j+1} &nbsp; / &nbsp; 03</small><h2>{title}</h2><p>{t}</p><a href="/fotos" className="under">Meer beelden</a></div></section>)}<Inventory/><section className="casaInfo"><div><small>In het appartement</small><h2>Alles bij de hand</h2><p>Het appartement is modern afgewerkt, met airconditioning in elke kamer en gratis wifi. Parkeer je auto op je ondergrondse privéplaats 75. De extra grote privéberging mag je vrij gebruiken voor je koffers en strandspullen.</p></div><div><small>Op het afgesloten domein</small><h2>Tussen de palmen</h2><p>Wandel door de aangelegde tuinen naar een van de drie zwembaden. Er is een padelplein, er zijn petanquebanen en de kinderen kunnen spelen in het speeltuintje.</p><a className="under" href="/omgeving">Wat is er in de buurt?</a></div></section><section className="notes"><Rules/></section></>}

{p==='fotos'&&<Gallery/>}
{p==='omgeving'&&<Places/>}
{p==='prijzen'&&<><Prices/><Terms/><Rules/></>}
{p==='contact'&&<Contact/>}
{p==='gastengids'&&<Guide/>}
{p==='privacy'&&<section><h2>Je verblijfsaanvraag</h2><p>De verhuurder van Casa Maëlys del Sol gebruikt je naam, e-mailadres, telefoonnummer, reisdata, aantal gasten en eventuele opmerkingen om je vraag te beantwoorden en je verblijf te regelen. Dit gebeurt op jouw verzoek ter voorbereiding en uitvoering van de huurovereenkomst. Zonder contactgegevens kunnen we je aanvraag niet opvolgen.</p><p>Bij goedkeuring vragen we voor het huurcontract ook je adres, identiteitskaart- of paspoortnummer, plaats van ondertekening en handtekening. Deze gegevens staan in de ondertekende PDF. Je kunt je eigen exemplaar na ondertekening downloaden. Beheerders hebben toegang via het dashboard. Na ondertekening ontvang je de PDF met deze gegevens ook via Brevo op je boekingsadres. Alleen de beheerders zien de aanvragen. De kalender toont uitsluitend bezette periodes. De technische verwerking verloopt via Cloudflare. Voor berichten over je aanvraag en verblijf kunnen we je naam, e-mailadres, telefoonnummer en de relevante boekingsgegevens via Brevo verwerken. We houden de inhoud en verzendstatus van deze berichten bij voor de opvolging van je verblijf. We bewaren aanvragen zolang nodig voor opvolging en afhandeling van je verblijf, en langer wanneer een wettelijke bewaarplicht geldt.</p><h2>Externe diensten</h2><p>Deze website plaatst zelf geen advertentiecookies. De hosting kan noodzakelijke cookies gebruiken voor toegang en beveiliging. Facebook en Google Maps hanteren hun eigen privacybeleid zodra je hun links opent.</p><h2>Je rechten</h2><p>Neem contact op voor inzage, correctie, verwijdering, beperking, overdracht of bezwaar. Je kan ook een klacht indienen bij je lokale toezichthouder of de Spaanse gegevensbeschermingsautoriteit <a href="https://www.aepd.es/">AEPD</a>.</p>{contact}</section>}
{p==='beschikbaarheid'?<><Arrival/><p>Kies je reisdata en stuur ons een vrijblijvende aanvraag. We bevestigen de beschikbaarheid en de prijs per e-mail.</p><Calendar admin={false}/><Terms/></>:p==='contact'?null:<section className="next"><Horizon/><h2>Tot in <em>Villamartín</em></h2><p className="invite">Interesse in een vakantie bij ons? Bekijk de <a href="/prijzen">prijzen</a> of <a href="/contact">stuur ons een berichtje</a>.</p>{book}</section>}</main>
<footer><div><h2>Casa Maëlys <em>del Sol</em></h2>{contact}</div><div className="links"><a href="/prijzen">Prijzen & huisregels</a><a href="/gastengids">Gastengids</a><a href="/privacy">Privacybeleid</a><a href="/beheer">Beheer</a><a href={url("",lang())+"?intro=1"} data-replay="">Intro opnieuw bekijken</a><a className="maker" href="https://marleo.tech"><Sun/><img src="/marleo.svg" alt=""/><span>marleo<span className="gt">.tech</span></span></a></div></footer></>
}

