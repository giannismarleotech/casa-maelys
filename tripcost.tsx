import {locale,tr} from './locale'
import {cfg} from './content'
import {departure,minimum,quote,bondFor} from './pricing.js'
const euro=(x:number)=>x.toLocaleString(locale(),{style:'currency',currency:'EUR'})
export default function TripCost({start,end,blocked=false}:any){
 if(!start)return <div className="tripCost" role="status">Vanaf {minimum} nachten. Kies je aankomst voor een prijsindicatie.</div>
 if(blocked)return <div className="tripCost" role="status">Deze periode is niet vrij. Kies een andere aankomstdag.</div>
 const q=quote(start,end||departure(start),cfg)
 if(!q)return <div className="tripCost" role="status">Kies een verblijf van minstens {minimum} nachten.</div>
 return <div className="tripCost" role="status">
 <div className="costLine"><b>{end&&!q.reference?'Geschatte huur':'Voorbeeldhuur'} · {q.count} nachten</b><strong>{q.total==null?'Op aanvraag':euro(q.total)}</strong></div>
 {q.reference&&<div>Voorbeeld op basis van de weekprijzen van {cfg.year}. Het tarief voor {cfg.year+1} is nog op aanvraag.</div>}
 {q.total==null?<div>Voor deze reisperiode bevestigen we de prijs persoonlijk.</div>:<details><summary>Hoe is dit berekend?</summary>
 {q.lines.map(l=><div key={l.season}>{l.season} · {l.n} {l.n===1?'nacht':'nachten'} × ({euro(l.rate)} / 7)</div>)}
 <div>Per appartement. We ronden het totaal af op centen en bevestigen de prijs per mail.</div></details>}
 <div className="extras"><b>Direct te betalen na goedkeuring: {euro(bondFor(q.count,cfg))} waarborg.</b> Tot en met 28 nachten geldt {euro(cfg.bond)}, vanaf 29 nachten {euro(cfg.longBond)}. Je boeking is definitief na ondertekening van de overeenkomst en ontvangst van de waarborg. Na controle krijg je de waarborg terug als alles in orde is. De volledige huur blijft verschuldigd.<br/>Alleen de eindschoonmaak van {euro(cfg.clean)} betaal je ter plaatse aan de keyholder.</div></div>
}
