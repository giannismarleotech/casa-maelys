import {BedDouble,ShowerHead,CarFront,Waves,Sun,Palmtree,Wifi,AirVent,ShieldCheck,Clock3,Sparkles,Zap,CalendarDays,ArrowUpRight,Footprints,Flag,ShoppingBag,Shell,Utensils,MapPin,Check,KeyRound,CloudSun,Snowflake,Flower2,Sunset} from 'lucide-react'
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
return <><p className="lead">Weekprijzen voor 2026 per appartement, voor maximaal vier gasten. Kies je seizoen om de kosten te bekijken.</p><div className="quote"><div>{seasons.map(([title,m,v,Icon,t],j)=><button className="season" key={title} aria-pressed={i===j} onClick={()=>I(j)}><Icon/><span><b>{title}</b>{m}<small>{t}</small></span><strong>€{v}</strong></button>)}</div><div className="bill"><small><CalendarDays/> Je verblijf in 2026</small><h2>{seasons[i][0]}</h2><label>Aantal weken <select value={w} onChange={e=>W(+e.target.value)}>{[1,2,3,4].map(v=><option key={v}>{v}</option>)}</select></label><p>Huur <b>€{sum}</b></p><p><Sparkles/> Eindschoonmaak <b>€90</b></p><p className="total" aria-live="polite">Totaal <strong>€{sum+90}</strong></p><p><ShieldCheck/> Waarborg apart <b>€300</b></p><a className="cta" href="/beschikbaarheid">Bekijk vrije data <ArrowUpRight/></a></div></div>
<p>Dit rekenvoorbeeld geldt voor volledige weken binnen één seizoen. Voor andere jaren of een verblijf over twee seizoenen maken we graag een voorstel.</p>
<h2>Wat zit er in de prijs?</h2><div className="included">{['Wifi','Waterverbruik','Zwembaden','Parking · plaats 75','Airconditioning','Ingericht appartement','Berging','70 kWh per week'].map(x=><span key={x}><Check/>{x}</span>)}</div>
<article><Zap/> Extra elektriciteit kost €0,50 per kWh boven het inbegrepen verbruik.</article><article><KeyRound/> Je reservatie is definitief zodra we het voorschot ontvangen.</article><article><ShieldCheck/> Na controle krijg je de waarborg binnen enkele dagen terug als alles in orde is achtergelaten.</article></>
}
const places=[
 ['Villamartín Plaza','Te voet','Wandel vanaf het appartement naar het plein. Ideaal voor een aperitief of een avond waarop niemand wil koken.',42,Utensils],
 ['Playa La Zenia','Strand','Neem je parasol mee naar het zandstrand. In de vroege ochtend is het licht op het water op zijn mooist.',46,Shell],
 ['Cabo Roig','Wandeling','Volg het kustpad langs de rotsen en kijk uit over kleine baaien. Neem water en stevige schoenen mee.',48,Footprints],
 ['Golf Villamartín','Golf','Plan je eerste afslag in de ochtend. Vraag de club vooraf naar starttijden en materiaalverhuur.',43,Flag],
 ['Zenia Boulevard','Winkelen','Combineer een middag winkels kijken met een lunch op het terras van het openluchtwinkelcentrum.',37,ShoppingBag]
] as const
export function Places(){
 const [i,I]=useState(0),[name,t,desc,n,Icon]=places[i]
 return <><p className="lead">Een avondje op wandelafstand of een dag aan zee? Kies je uitstap en open meteen de route vanaf je eigen locatie.</p><div className="places"><div>{places.map(([x,t,d,m,A],j)=><button key={x} aria-pressed={j===i} onClick={()=>I(j)}><A/>{x}<ArrowUpRight/></button>)}</div><div key={name}><img src={'/'+n+'.webp'} alt="Sfeerbeeld uit de omgeving van Orihuela Costa"/><small><Icon/>{t}</small><h2>{name}</h2><p>{desc}</p><a className="cta" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(name+', Orihuela Costa, Spanje')}><MapPin size={18}/> Route plannen</a></div></div></>
}
