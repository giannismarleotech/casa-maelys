import {Photo} from './photo'
import {BedDouble,ShowerHead,CarFront,Waves,Sun,Palmtree,Wifi,AirVent,ShieldCheck,Clock3,Brush,Zap,CalendarDays,Footprints,Flag,ShoppingBag,Shell,Utensils,MapPin,Check,KeyRound,CloudSun,Snowflake,Flower2,Sunset} from 'lucide-react'
import {useState} from 'react'
const facilities=[BedDouble,ShowerHead,Sun, Waves,CarFront,AirVent]
export function Features(){return <aside className="fac">{['2 slaapkamers','2 badkamers','3 terrassen','3 zwembaden','Eigen parking','Airco'].map((t,i)=>{const Icon=facilities[i];return <div key={t}><Icon/>{t}</div>})}</aside>}
const seasons=[
 ['Laagseizoen','November t.e.m. maart',450,Snowflake,'Rustige weken om te overwinteren of te golfen.'],
 ['Tussenseizoen','April, mei en oktober',525,Flower2,'Zachte dagen voor een uitstap langs de kust.'],
 ['Hoogseizoen','Juni en september',700,CloudSun,'Lange dagen aan zee, avondeten op het terras.'],
 ['Schoolvakanties','Juli en augustus',825,Sun,'Met het gezin tussen strand en zwembad.']
] as const
export function Prices(){
const [i,I]=useState(0),[w,W]=useState(1),sum=seasons[i][2]*w
return <><p className="lead">Weekprijzen voor 2026 per appartement, voor maximaal vier gasten. Kies je seizoen om de kosten te bekijken.</p><div className="quote"><div>{seasons.map(([title,m,v,Icon,t],j)=><button className="season" key={title} aria-pressed={i===j} onClick={()=>I(j)}><Icon/><span><b>{title}</b>{m}<small>{t}</small></span><strong>€{v}</strong></button>)}</div><div className="bill"><small><CalendarDays/> Je verblijf in 2026</small><h2>{seasons[i][0]}</h2><label>Aantal weken <select value={w} onChange={e=>W(+e.target.value)}>{[1,2,3,4].map(v=><option key={v}>{v}</option>)}</select></label><p>Huur <b>€{sum}</b></p><p><Brush/> Eindschoonmaak <b>€90</b></p><p className="total" aria-live="polite">Totaal <strong>€{sum+90}</strong></p><p><ShieldCheck/> Waarborg apart <b>€300</b></p><a className="cta" href="/beschikbaarheid">Bekijk beschikbaarheid</a></div></div>
<p>Dit rekenvoorbeeld geldt voor volledige weken binnen één seizoen. Voor andere jaren of een verblijf over twee seizoenen maken we graag een voorstel.</p>
<h2>Wat zit er in de prijs?</h2><div className="included">{['Wifi','Waterverbruik','Zwembaden','Parking · plaats 75','Airconditioning','Ingericht appartement','Berging','70 kWh per week'].map(x=><span key={x}><Check/>{x}</span>)}</div>
<article><Zap/> Extra elektriciteit kost €0,50 per kWh boven het inbegrepen verbruik.</article><article><KeyRound/> Je reservatie is definitief zodra we het voorschot ontvangen.</article><article><ShieldCheck/> Na controle krijg je de waarborg binnen enkele dagen terug als alles in orde is achtergelaten.</article></>
}
const trips=[
 ['Villamartín Plaza','Eten & drinken','Te voet vanaf de casa','Laat de auto in de garage en wandel naar het plein voor een aperitief. Kijk eerst even rond op de verschillende verdiepingen voor je een terras kiest.','Villamartín Plaza',42,Utensils],
 ['La Zenia','Strand','Zandstrand · Cala Bosque','Neem een parasol en een koelbox mee voor een ochtend op het strand. Zoek op de lokale wegwijzers naar Cala Bosque, de Spaanse naam van dit strand.','Playa Cala Bosque La Zenia',46,Shell],
 ['Cabo Roig','Wandelen','Haven en kustpad','Begin aan de jachthaven en wandel een stukje langs de rotskust. Keer terug wanneer je wilt. Draag stevige schoenen en neem water mee.','Puerto Deportivo Cabo Roig',48,Footprints],
 ['Cala Capitán','Strand','Tussen La Zenia en Cabo Roig','Liever een tweede strand ontdekken? Neem een handdoek mee naar de baai van Cala Capitán en combineer je strandbezoek met een wandeling in Cabo Roig.','Playa Cala Capitán',0,Shell],
 ['Golf Villamartín','Golf','Starttijd vooraf regelen','Speel een ronde op de baan in Villamartín. Vraag de club vooraf naar de greenfee en de mogelijkheden om clubs te huren.','Campo de Golf Villamartín',0,Flag],
 ['Zenia Boulevard','Winkelen','Winkels en terrassen','Combineer een paar uur winkelen met een lunch op het plein. Controleer voor vertrek de openingstijden, zeker op zon- en feestdagen.','Centro Comercial Zenia Boulevard',0,ShoppingBag]
] as const
const directions=(x:string)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(x+', Orihuela Costa, Spanje')+(x==='Villamartín Plaza'?'&travelmode=walking':'')
export function Places(){
 const [filter,F]=useState('Alles')
 const found=trips.filter(t=>filter==='Alles'||t[1]===filter)
 return <><div className="coast"><Photo id={39} early/><div><small>Vanuit Villamartín</small><h2>Een dag aan de <em>Costa Blanca</em></h2><p>Ga ’s ochtends naar La Zenia, wandel na de lunch langs de kust bij Cabo Roig en sluit de dag af op Villamartín Plaza. Vanaf de casa kun je te voet naar het plein.</p><a className="under" href={directions('Valentino Golf Villamartín')}><MapPin size={18}/> Ligging van de casa</a></div></div>
 <div className="filters areas" aria-label="Soort uitstap">{['Alles',...new Set(trips.map(t=>t[1]))].map(x=><button key={x} className={x===filter?'active':''} aria-pressed={x===filter} onClick={()=>F(x)}>{x}</button>)}</div>
 <div key={filter} className="excursions">{found.map(([name,cat,tip,copy,where,id,Icon])=><article key={name}>{id>0&&<Photo id={id}/>}<div><small><Icon size={20}/>{cat}</small><h2>{name}</h2><b>{tip}</b><p>{copy}</p><div className="routes"><a href={directions(where)} target="_blank" rel="noopener"><MapPin size={17}/>Route in Google Maps</a>{cat==='Winkelen'&&<a href="https://zeniaboulevard.es/" target="_blank" rel="noopener">Openingsuren</a>}{cat==='Golf'&&<a href="https://www.villamartingolfclub.com/home" target="_blank" rel="noopener">Golfclub</a>}</div></div></article>)}</div>
 <p className="fine">Google Maps berekent de route vanaf je huidige locatie. De kustfoto’s geven een indruk van de regio.</p></>
}
