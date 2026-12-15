import {useState} from 'react'
import {devices,hostNote,address,taxi,routesInfo,arrival,stay,leave,near,shops,book} from './guide'
function List({items,title}:{items:string[],title:string}){
 const [done,set]=useState<number[]>([])
 return <section><h2>{title}</h2><p aria-live="polite">{done.length} van {items.length} afgevinkt</p>{items.map((s,i)=><label key={s}><input type="checkbox" checked={done.includes(i)} onChange={()=>set(a=>a.includes(i)?a.filter(n=>n!==i):[...a,i])}/>{s}</label>)}<button className="under" onClick={()=>set([])}>Lijst wissen</button></section>
}
export default function Guide(){
 return <div className="guestbook">
 <p className="lead">Welkom in Casa Maëlys del Sol! Vanaf 14.00 uur kunnen jullie inchecken. Op de vertrekdag vragen we jullie om uiterlijk 10.00 uur uit te checken.</p>
 <p>{hostNote}</p>
 <section><h2>Op weg naar de casa</h2><p style={{whiteSpace:'pre-line'}}>{address}</p><p>Laad de bagage even uit voor het gebouw. In de ondergrondse garage is plaats 75 voor jullie gereserveerd.</p>
 {routesInfo.map(([label,origin,text])=><details key={label}><summary>{label}</summary><p>{text}</p><a className="under" target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+encodeURIComponent(origin)+'&destination='+encodeURIComponent('Valentino Golf I, Calle La Revoltosa, Villamartín, 03189 Orihuela Costa, Alicante, España')}>Open route in Google Maps</a></details>)}
 <p>Reistijden en prijzen zijn indicatief. Vraag vooraf naar het taxitarief.</p>
 <details><summary>Toon dit aan de taxichauffeur</summary><p lang="es">{taxi}</p></details></section>
 <List title="Bij aankomst" items={arrival}/>
 <section><h2>Tijdens jullie verblijf</h2><ul>{stay.map(s=><li key={s}>{s}</li>)}</ul><p>Op het domein zijn er drie zwembaden, een padelplein, petanquebanen, een speeltuin en tuinen.</p><p>{near} {shops}</p><a className="under" href="/omgeving">Bekijk de weekmarkten en uitstappen</a></section>
 <section><h2>Wegwijs in het appartement</h2>{devices.map(([title,text])=><details key={title}><summary>{title}</summary><p>{text}</p></details>)}</section>
 <List title="Voor vertrek om 10.00 uur" items={[...leave,'Volg de instructies voor de sleutels in jullie vertrekmail.']}/>
 <section><h2>Het gastenboek</h2><p>{book}</p><p>Bij spoed, ook voor een ambulance, bel <a href="tel:112">112</a>. Nationale politie <a href="tel:091">091</a>.</p><a href="/contact" className="under">Contact met de eigenaar</a></section></div>
}
