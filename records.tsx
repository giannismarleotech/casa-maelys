import {useState} from 'react'
import {bookingRef} from './letters.js'
import {short} from './stay'
export const localStamp=(value:string)=>value?.replace('(Madrid)','(lokale tijd)')
const state=(r:any)=>r.externalAt?'Extern ondertekend':r.signedAt?'Ondertekend':r.agreement&&r.status==='Vast'?'Wacht op handtekening':'Geen huidig contract'
export function Documents({row:r}:any){
 const base='/api?contract&booking='+encodeURIComponent(r.id)
 const links=(url:string)=><div className="docButtons"><a href={url+'&inline=1'} target="_blank" rel="noopener noreferrer">PDF bekijken</a><a href={url} download>Downloaden</a></div>
 const files=r.documents||[]
 const current=files.find((f:any)=>f.code===r.agreement?.code)
 const prior=files.filter((f:any)=>f!==current)
 return <>
 {r.externalAt&&<div className="docPaper"><b>Extern ondertekend</b><span>Geregistreerd op {localStamp(r.externalAt)}</span><span>Het origineel wordt buiten Casa Beheer bewaard.</span></div>}
 {current&&<div className="docPaper"><b>Ondertekend huurcontract</b><span>Getekend op {localStamp(current.signed)}</span>{links(base+'&code='+encodeURIComponent(current.code))}</div>}
 {!current&&r.signedAt&&<p role="alert">Ondertekende PDF niet gevonden. Vernieuw het overzicht.</p>}
 {r.agreement&&!r.signedAt&&r.status==='Vast'&&<div className="docPaper pending"><b>Nog te ondertekenen</b><span>Ongetekend exemplaar</span>{links(base+'&draft='+encodeURIComponent(r.agreement.code))}</div>}
 {prior.length>0&&<details className="docHistory"><summary>Eerder ondertekende versies ({prior.length})</summary>{prior.map((f:any)=><div className="docPaper" key={f.code}><b>Getekend op {localStamp(f.signed)}</b><span>Versie {f.code.slice(0,8)}</span>{links(base+'&code='+encodeURIComponent(f.code))}</div>)}</details>}
 </>
}
export default function Records({rows,open}:any){
 const [query,Q]=useState(''),[filter,F]=useState('Alle')
 const all=rows.filter((r:any)=>r.documents?.length||r.externalAt||r.agreement||(!r.block&&r.status==='Vast'))
 const results=all.filter((r:any)=>[bookingRef(r.id),r.name,r.email,r.phone,r.start,r.end,short(r.start),short(r.end),r.status,...(r.documents||[]).map((d:any)=>localStamp(d.signed))].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const match=(r:any,s:string)=>s==='Alle'||(s==='Ondertekend'?!!r.externalAt||r.documents?.length>0:state(r)===s)
 const list=results.filter((r:any)=>match(r,filter))
 return <section className="docIndex"><p>Ook afgelopen en geannuleerde boekingen met een contract staan hier. Open een PDF om de handtekening op de laatste pagina te bekijken.</p>
 <label>Contract zoeken<input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="Naam, boekingsnummer, e-mail of datum"/></label>
 <div className="docFilters">{['Alle','Ondertekend','Extern ondertekend','Wacht op handtekening','Geen huidig contract'].map(s=><button key={s} aria-pressed={s===filter} onClick={()=>F(s)}>{s} · {results.filter((r:any)=>match(r,s)).length}</button>)}</div>
 <div className="docGrid">{list.map((r:any)=><article key={r.id}><div><small>{bookingRef(r.id)} · {r.status==='Vast'?'Boeking':r.status}</small><h2>{r.name}</h2><span>{short(r.start)} – {short(r.end)}</span></div>
 {!r.externalAt&&!r.agreement&&<b>Geen huidig contract</b>}<Documents row={r}/><button type="button" className="under" onClick={()=>open(r)}>Boeking openen</button></article>)}</div>
 {!list.length&&<p role="status">Geen boekingen gevonden met deze selectie.</p>}</section>
}

