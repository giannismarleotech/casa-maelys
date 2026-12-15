import {income} from './income.js'
const euro=(n:number)=>n.toLocaleString('nl-BE',{style:'currency',currency:'EUR'})
const months=['Januari','Februari','Maart','April','Mei','Juni','Juli','Augustus','September','Oktober','November','December']
const mm=(i:number)=>String(i+1).padStart(2,'0')
export default function IncomeView({rows,year,month,change,group,filter,current}:any){
 const stats=income(rows,year,month)
 const years=Array.from(new Set<string>([current,...rows.filter((r:any)=>r.status==='Vast').map((r:any)=>r.start.slice(0,4))])).sort().reverse()
 const series=months.map((label,i)=>({...income(rows,year,mm(i)),label,key:mm(i)}))
 const max=Math.max(1,...series.map(v=>v.booked))
 return <section className="income">
 <div className="dashLine"><h2>Huurinkomsten</h2><div className="period">
 <label>Aankomstjaar<select value={year} onChange={e=>change(e.target.value,'')}><option value="">Alle jaren</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
 <label>Maand<select value={month} onChange={e=>change(year||current,e.target.value)}><option value="">Alle maanden</option>{months.map((m,i)=><option key={m} value={mm(i)}>{m}</option>)}</select></label>
 </div></div>
 <div className="figures" aria-live="polite">{[['Geboekte huur',stats.booked],['Ontvangen huur',stats.paid],['Nog te ontvangen',stats.open]].map(([label,n])=><div key={label}>{label}<strong>{euro(n)}</strong></div>)}</div>
 <p>{stats.stays.length} boekingen · {stats.nights} nachten · Waarborg in beheer {euro(stats.held)} · Waarborg open {euro(stats.pending)}</p>
 <p className="basis">Elke goedgekeurde boeking telt volledig mee in de aankomstmaand, ook als de waarborg nog openstaat. Ontvangen huur is wat je zelf bij die boekingen registreert, ongeacht de betaaldatum. Waarborgen en schoonmaak tellen niet mee als huur.</p>
 {year&&<div className="trend"><div className="dashLine"><b>{year} per maand</b><span>Ontvangen en openstaande huur</span></div>
 {series.map(s=><button type="button" key={s.key} aria-pressed={month===s.key} onClick={()=>change(year,month===s.key?'':s.key)}><b>{s.label.slice(0,3)}</b><span className="bars"><i style={{width:100*s.paid/max+'%'}}/><i style={{width:100*s.open/max+'%'}}/></span><span>{euro(s.paid)} <small>ontvangen</small></span><span>{euro(s.open)} <small>open</small></span></button>)}</div>}
 <b>Boekingen op betaalstatus</b><div className="payFilters">{['Alle','Betaald','Deels betaald','Onbetaald','Onbekend'].map(k=><button type="button" key={k} aria-pressed={group===k} onClick={()=>filter(k)}>{k==='Onbekend'?'Zonder huurprijs':k} · {k==='Alle'?stats.stays.length:stats.count(k)}</button>)}</div>
 </section>
}
