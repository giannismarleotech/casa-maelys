import {MinimumNotice} from './stay'
import {minStay,bondFor} from './pricing.js'
import Arrival from './arrival'
import {cfg,preview,paint,read} from './content'
import {Photo} from './photo'
import {BedDouble,ShowerHead,CarFront,Waves,Sun,Palmtree,Wifi,AirVent,ShieldCheck,Clock3,Brush,Zap,CalendarDays,Footprints,Flag,ShoppingBag,Shell,Utensils,MapPin,Check,KeyRound,CloudSun,Snowflake,Flower2,Sunset} from 'lucide-react'
import {useState,useLayoutEffect} from 'react'
const facilities=[BedDouble,ShowerHead,Sun, Waves,CarFront,AirVent]
export function Features(){return <aside className="fac">{['2 slaapkamers','2 badkamers','3 terrassen','3 zwembaden','Eigen parking','Airco'].map((t,i)=>{const Icon=facilities[i];return <div key={t}><Icon/>{t}</div>})}</aside>}
const baseSeasons=[
 ['Laagseizoen','November t.e.m. maart',450,Snowflake,'Rustige weken om te overwinteren of te golfen.'],
 ['Tussenseizoen','April, mei en oktober',525,Flower2,'Zachte dagen voor een uitstap langs de kust.'],
 ['Hoogseizoen','Juni en september',700,CloudSun,'Lange dagen aan zee, avondeten op het terras.'],
 ['Schoolvakanties','Juli en augustus',825,Sun,'Met het gezin tussen strand en zwembad.']
] as const
export function Prices(){
const minimum=minStay(cfg)
const seasons=baseSeasons.map(([t,m,v,I,c],j)=>[t,m,cfg.rates[j],I,c] as const)
const [i,I]=useState(0),[w,W]=useState(Math.max(7,minimum)),sum=Math.round(seasons[i][2]*100*w/7)/100
return <><p className="lead" data-price="">Weekprijzen voor {cfg.year} per appartement, voor maximaal vier gasten. Kies een seizoen om je huurprijs te berekenen.</p><MinimumNotice/><div className="quote"><div>{seasons.map(([title,m,v,Icon,t],j)=><button className="season" key={title} aria-pressed={i===j} onClick={()=>I(j)}><Icon/><span><b>{title}</b>{m}<small>{t}</small></span><strong>€{v}</strong></button>)}</div><div className="bill"><small><CalendarDays/> Je verblijf in {cfg.year}</small><h2>{seasons[i][0]}</h2><label>Aantal nachten <select value={w} onChange={e=>W(+e.target.value)}>{Array.from({length:366-minimum},(_,j)=>minimum+j).map(v=><option key={v}>{v}</option>)}</select></label><p className="total" aria-live="polite">Huurprijs <strong>€{+sum.toFixed(2)}</strong></p><p><Brush/> Eindschoonmaak <b>€{cfg.clean}</b></p><div className="payLocal">Je betaalt de eindschoonmaak apart ter plaatse aan de sleutelbeheerder (keyholder).</div><p><ShieldCheck/> Waarborg vooraf <b>€{bondFor(w,cfg)}</b></p><div className="payLocal">Tot en met 28 nachten betaal je €{cfg.bond} waarborg, vanaf 29 nachten €{cfg.longBond}. De betaalgegevens staan in de bevestigingsmail. Je betaalt de volledige huurprijs. Na controle krijg je de waarborg terug als alles in orde is.</div><a className="cta" href="/beschikbaarheid">Bekijk beschikbaarheid</a></div></div><Arrival timesOnly/>
<p>Dit voorbeeld geldt voor één seizoen. Kies je reisdata bij Beschikbaarheid voor een indicatie per nacht, ook als je tijdens twee seizoenen verblijft.</p>
<h2>Wat zit er in de prijs?</h2><div className="included">{['Wifi','Waterverbruik','Zwembaden','Parking · plaats 75','Airconditioning','Ingericht appartement','Berging',cfg.kwh+' kWh per week'].map(x=><span key={x}><Check/>{x}</span>)}</div>
<article><Zap/> Extra elektriciteit kost €{cfg.extra.toFixed(2).replace('.',',')} per kWh boven het inbegrepen verbruik.</article><article><KeyRound/> Betaal de waarborg meteen na goedkeuring. Je boeking is definitief zodra we de ondertekende overeenkomst en de waarborg ontvangen.</article><article><ShieldCheck/> Na controle krijg je de waarborg binnen enkele dagen terug als alles in orde is achtergelaten.</article></>
}
const trips=[
 ['Villamartín Plaza','Eten & drinken','Te voet vanaf de casa','Van een kop koffie op een zonnig terras tot tapas in de late uurtjes. Op het plein vind je restaurants en bars, geregeld met livemuziek.','Villamartín Plaza',42,Utensils],
 ['La Zenia','Strand','Cala Bosque · circa 4 km','Neem een parasol en een koelbox mee voor een ochtend op het strand. Zoek op de lokale wegwijzers naar Cala Bosque, de Spaanse naam van dit strand.','Playa Cala Bosque La Zenia',46,Shell],
 ['Cabo Roig','Wandelen','Haven en kustpad','Begin aan de jachthaven en wandel een stukje langs de rotskust. Keer terug wanneer je wilt. Draag stevige schoenen en neem water mee.','Puerto Deportivo Cabo Roig',48,Footprints],
 ['Cala Capitán','Strand','Tussen La Zenia en Cabo Roig','Liever een tweede strand ontdekken? Neem een handdoek mee naar de baai van Cala Capitán en combineer je strandbezoek met een wandeling in Cabo Roig.','Playa Cala Capitán',0,Shell],
 ['Golf Villamartín','Golf','Op circa 500 meter van de casa','Speel een ronde op de baan in Villamartín. Vraag de club vooraf naar de greenfee en de mogelijkheden om clubs te huren.','Campo de Golf Villamartín',0,Flag],
 ['Zenia Boulevard','Winkelen','Ongeveer 10 minuten rijden','Combineer een paar uur winkelen met een lunch op het plein. Controleer voor vertrek de openingstijden, zeker op zon- en feestdagen.','Centro Comercial Zenia Boulevard',0,ShoppingBag],
 ['Torrevieja','Stad','Minder dan een halfuur rijden','Wandel langs de jachthaven en de boulevard, struin langs de avondkraampjes en kies een restaurant aan het water. Op vrijdag kun je er ook naar de weekmarkt.','Puerto de Torrevieja',0,MapPin]
] as const
const directions=(x:string)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(x+(x==='Puerto de Torrevieja'?', Alicante, Spanje':', Orihuela Costa, Spanje'))+(x==='Villamartín Plaza'?'&travelmode=walking':'')
const markets=[
 ['Woensdag','San Miguel de Salinas','Mercadillo semanal, Calle Juan XXIII, San Miguel de Salinas'],
 ['Donderdag','Campoamor bij Cabo Roig','Mercadillo de Campoamor, Calle Fuego, Orihuela Costa'],
 ['Vrijdag','Torrevieja','Mercadillo de Torrevieja, Avenida Delfines Viudes 1, Torrevieja'],
 ['Zaterdag','Playa Flamenca','Mercadillo Playa Flamenca, Calle Nicolás de Bussi, Orihuela Costa'],
 ['Zondag','El Raso · Lemon Tree Market','Lemon Tree Market, Camino del Raso, Guardamar del Segura']
]
export function Places(){
 const [filter,F]=useState('Alles')
 const [changed,C]=useState(false)
 useLayoutEffect(()=>{if(!changed)return;const el=document.querySelector<HTMLElement>('.excursions');if(el)paint(el,'omgeving')},[filter])
 const found=trips.filter(t=>filter==='Alles'||t[1]===filter)
 return <><div className="coast"><Photo id={39} early/><div><small>Vanuit Villamartín</small><h2>Een dag aan de <em>Costa Blanca</em></h2><p>Met meer dan 300 zonnige dagen per jaar is er volop tijd voor het buitenleven. De zandstranden van Orihuela Costa liggen op zo’n 4 km van de casa. Ontdek de wandel- en fietsroutes in de buurt of strijk neer bij een beachclub.</p><a className="under" href={directions('Valentino Golf Villamartín')}><MapPin size={18}/> Ligging van de casa</a></div></div>
 <div className="filters areas" aria-label="Soort uitstap">{['Alles',...new Set(trips.map(t=>t[1]))].map(x=><button key={x} className={x===filter?'active':''} aria-pressed={x===filter} onClick={()=>{C(true);F(x)}}>{x}</button>)}</div>
 <div key={filter} className="excursions">{found.map(([name,cat,tip,copy,where,id,Icon])=><article key={name}>{id>0&&<Photo id={id}/>}<div><small><Icon size={20}/>{cat}</small><h2>{name}</h2><b>{tip}</b><p>{copy}</p><div className="routes"><a href={directions(where)} target="_blank" rel="noopener"><MapPin size={17}/>Route in Google Maps</a>{cat==='Winkelen'&&<a href="https://zeniaboulevard.es/" target="_blank" rel="noopener">Openingsuren</a>}{cat==='Golf'&&<a href="https://www.villamartingolfclub.com/home" target="_blank" rel="noopener">Golfclub</a>}</div></div></article>)}</div>
 <p className="fine">De afstanden en rijtijden vanaf de casa zijn indicatief. Google Maps berekent de route vanaf je huidige locatie. De foto’s geven een indruk van de regio.</p>
 <section className="weeklist"><small><ShoppingBag size={18}/> Op de markt</small><h2>De weekmarkten <em>in de buurt</em></h2>
 <p>Haal vers fruit, groenten en olijven voor de lunch op het terras. Tussen de kramen vind je ook kleding, souvenirs en ambachtelijke lekkernijen. Voor een grote markt is El Raso op zondag een aanrader.</p>
 {markets.map(([day,name,where])=><a key={day} href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(where+', Spanje')} target="_blank" rel="noopener noreferrer"><b>{day}</b><span>{name}</span><span><MapPin size={17}/>Route</span></a>)}
 <p className="fine">Rond feestdagen kunnen marktdagen veranderen. Controleer voor vertrek de lokale aankondigingen.</p></section>
 <section className="casaInfo"><div><small>Dagelijkse boodschappen</small><h2>Vers brood bij het ontbijt</h2><p>Op enkele minuten rijden vind je bakkerijen, Aldi, Lidl en andere supermarkten.</p></div><div><small>Bereikbaarheid</small><h2>Met het vliegtuig</h2><p>De casa is vlot bereikbaar vanaf de luchthavens van Alicante en Murcia. <a href="/contact">Neem contact op</a> als je vragen hebt over je aankomst.</p></div></section></>
}


