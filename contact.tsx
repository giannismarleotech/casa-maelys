import {Phone,Mail,MapPin,CalendarDays} from 'lucide-react'
import {Photo} from './photo'
const tel='+32468599697'
const email='Casamaelysdelsol@gmail.com'
const fb='https://www.facebook.com/profile.php?id=61591450533141'
const map='https://www.google.com/maps/search/?api=1&query=Valentino+Golf+Villamartin+Orihuela+Costa+Spain'
const chat='https://wa.me/'+tel.slice(1)+'?text='+encodeURIComponent('Hallo Casa Maëlys del Sol, ik heb een vraag over een verblijf in Villamartín. ')
function WhatsApp(){
return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path fillRule="evenodd" d="M12 1a11 11 0 0 0-9.55 16.45L1 23l5.7-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.73 16.65l-.36-.21-3.1.81.82-3-.25-.39A9 9 0 0 1 12 3Z"/><path d="M8.14 6.8c.26-.16.73-.16 1-.14.29.01.43.14.56.46l1 2.4c.12.29.07.53-.11.77l-.75.94c-.15.17-.16.31-.04.51.68 1.18 1.78 2.22 3.19 2.83.23.1.4.08.54-.1l1-1.22c.15-.2.38-.24.64-.13l2.27 1.1c.3.15.37.26.33.56-.17 1.61-1.4 2.5-2.85 2.52-2.1.03-4.94-1.81-6.57-3.67-1.59-1.84-2.03-3.09-1.97-4.41.04-.88.55-1.87 1.76-2.42Z"/></svg>
}
function Facebook(){
return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M24 12A12 12 0 1 0 10.125 23.854V15.47H7.078V12h3.047V9.356c0-3.008 1.79-4.67 4.532-4.67 1.312 0 2.686.235 2.686.235v2.953h-1.514c-1.49 0-1.954.926-1.954 1.875V12h3.328l-.532 3.47h-2.796v8.384A12 12 0 0 0 24 12Z"/></svg>
}
export function Chat({compact=false}:{compact?:boolean}){
return <a className={compact?'chat compact':'chat'} href={chat} aria-label="Stuur Casa Maëlys een WhatsApp-bericht" title="WhatsApp" target="_blank" rel="noopener noreferrer"><WhatsApp/>{!compact&&'Stuur een WhatsApp-bericht'}</a>
}
export function Channels({full=false}:{full?:boolean}){
return <div className={'channels '+(full?'full':'')}>
 {full?<Chat/>:<a className="whatsapp" href={chat} target="_blank" rel="noopener noreferrer"><WhatsApp/>WhatsApp</a>}
 <a href={'tel:'+tel}><Phone/><span>{full&&<b>Bel ons</b>}+32 468 59 96 97</span></a>
 <a href={'mailto:'+email}><Mail/><span>{full&&<b>E-mail</b>}{email}</span></a>
 <a className="facebook" href={fb} target="_blank" rel="noopener noreferrer"><Facebook/><span>{full&&<b>Facebook</b>}{full?'Casa Maelys':'Facebook · Casa Maelys'}</span></a>
 {!full&&<a href={map} target="_blank" rel="noopener noreferrer"><MapPin/><span>Valentino Golf · Villamartín, Orihuela Costa</span></a>}
 </div>
}
export default function Contact(){
 return <><div className="reach"><div><small>Contact &nbsp; / &nbsp; Casa Maëlys del Sol</small><h1>Een vraag over <em>je verblijf?</em></h1>
 <p>Laat ons weten wanneer je naar Villamartín wilt komen en met hoeveel personen. We kijken graag mee.</p><Channels full/></div>
 <figure><Photo id={43} early/><figcaption><div><small>Hier vind je ons</small><h2>Valentino Golf</h2>Villamartín · Orihuela Costa, Spanje</div><a className="under" href={map} target="_blank" rel="noopener noreferrer"><MapPin size={18}/>Open Google Maps</a></figcaption></figure></div>
 <section className="direct"><div><h2>Al data in gedachten?</h2><p>Kies je aankomst en vertrek in de kalender. Je aanvraag is vrijblijvend.</p></div><a href="/beschikbaarheid" className="cta"><CalendarDays size={18}/>Bekijk beschikbaarheid</a></section></>
}
