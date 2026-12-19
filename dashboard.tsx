import Install from './install'
import Records,{Documents,localStamp} from './records'
import IncomeView from './income-view'
import {income,paymentGroup} from './income.js'
import {bookingRef,renderMail} from './letters.js'
import {halves,estimate,standardRates} from './pricing.js'
import {read} from './content'
import Answer from './answer'
import {useEffect,useRef,useState} from 'react'
import Mailbox from './mailbox'
import Login from './login'
import Studio from './studio'
import {FileText,LayoutDashboard,Inbox,BookOpen,Wallet,Archive,PanelTop,Images,Tags,Sun,ExternalLink,CalendarDays,Lock,Mail,Phone,Plus,RefreshCw,LogOut,X,Search} from 'lucide-react'
import {short,today,nights} from './stay'
type Row=Record<string,any>
const titles:Record<string,string>={Nieuw:'Te bevestigen',Optie:'In optie',Vast:'Bevestigd',Blok:'Geblokkeerd',Afgewezen:'Afgewezen',Geannuleerd:'Geannuleerd'}
const statusTitle=(row:Row)=>row.status==='Vast'&&row.agreement&&!row.signedAt?'Wacht op handtekening':row.status==='Vast'&&!row.externalAt&&!row.agreement&&!row.email?'Zonder contract':row.stayType==='own'&&row.status==='Blok'?'Eigen verblijf':row.status==='Vast'&&row.deposit!==0&&row.bondState!=='paid'&&row.bondState!=='returned'?'Wacht op waarborg':titles[row.status]
const held=(r:Row)=>['Vast','Blok','Optie'].includes(r.status)
const closed=(r:Row)=>['Geannuleerd','Afgewezen'].includes(r.status)
const past=(r:Row)=>closed(r)||r.end<today()
const money=(n:number)=>n.toLocaleString('nl-BE',{style:'currency',currency:'EUR'})
const iso=(d:Date)=>d.toISOString().slice(0,10)
const shift=(day:string,n:number)=>iso(new Date(Date.parse(day)+n*86400000))
function unpack(row:Row){
 const info=JSON.parse(row.info)
 const block=!!info.block||row.status==='Blok'||(!info.n&&info.name==='Handmatig geblokkeerd')
 return {...info,...row,block,status:block&&row.status==='Vast'?'Blok':row.status,before:row.status,previous:row.info}
}
function Editor({rates,history,row,close,save,busy,error}:any){
 const ref=useRef<HTMLDialogElement>(null)
 const [draft,V]=useState<Row>(row.status==="Vast"&&row.id&&row.total!=null?{...row,autoPrice:false}:row)
 const cost=estimate(draft.start,draft.end,rates)
 const auto=draft.autoPrice??(draft.total==null)
 const own=draft.stayType==='own'
 const friends=draft.stayType==='friends'
 const waived=friends&&draft.waiveBond!==false
 const bondLocked=['paid','returned'].includes(row.bondState)
 function selectStay(type:string){
 const personal=type==='own'
 V({...draft,stayType:type,block:personal,status:personal?'Blok':own?'Vast':draft.status,waiveBond:type==='friends'&&!bondLocked})
 }
 const v:Row={...draft,autoPrice:auto,total:auto?cost?.total:draft.total,deposit:waived?0:!row.waiveBond&&row.status==='Vast'&&row.start===draft.start&&row.end===draft.end&&row.deposit!=null?row.deposit:cost?.deposit}
 const external=v.externalContract??!!row.externalAt
 const externalChanged=v.status==='Vast'&&!v.block&&external!==!!row.externalAt
 const decisions:any={Vast:['Bevestigen',external?'Contract extern ondertekend. Er wordt geen tekenlink verstuurd.':!v.email?'Zonder e-mailadres wordt geen contract verstuurd.':row.signedAt&&v.bondState==='paid'?'Na controle van de gegevens volgt de bevestiging.':'De gast ontvangt het contract en de betaalgegevens. De data blijven gereserveerd.'],Afgewezen:['Niet bevestigen','De data blijven vrij. De gast krijgt een afwijzing.'],Geannuleerd:['Annuleren','De data komen vrij. De gast krijgt een annulering.'],Optie:['In optie zetten','De data worden tijdelijk bezet. De gast krijgt een optiemail.'],Nieuw:['Terug naar aanvraag','De data komen vrij.']}
 const changed=row.status!==v.status||!row.id
 const receivedNow=v.bondState==='paid'&&(!row.bondState||row.bondState==='open')
 const revised=v.status==='Vast'&&row.status==='Vast'&&row.id&&(receivedNow||row.start!==v.start||row.end!==v.end||Number(v.total)!==row.total||v.name!==row.name||(v.phone||"")!==(row.phone||"")||Number(v.n)!==Number(row.n)||v.email!==row.email||v.deposit!==row.deposit)
 const [proof,setProof]=useState('')

 const [mailConfig,loadConfig]=useState<any>()
 const kind=({Vast:2,Geannuleerd:10,Afgewezen:9,Optie:1} as Record<string,number>)[v.status]
 const previewMail=mailConfig&&kind&&cost&&v.email&&(changed||revised)?renderMail(mailConfig,kind,{...v,agreement:external?undefined:v.agreement,paid:Number(v.paid||0),total:v.total==null||v.total===''?null:Number(v.total),clean:row.clean??rates.clean}):null
 useEffect(()=>{if(!row.id||row.block)return
 let alive=true
 fetch('/api?mails&booking='+encodeURIComponent(row.id),{cache:'no-store'}).then(r=>r.json()).then(data=>{
 if(!alive)return
 loadConfig(data.config);const last=data.logs?.[0]
 setProof(!data.config?.live?'Automatische mail staat uit':last?'Laatste mail · '+last.state+' · '+(last.reason||last.subject||'In verwerking'):'Nog geen mail verstuurd')
 }).catch(()=>{if(alive)setProof('Mailstatus niet beschikbaar')})
 return()=>{alive=false}
 },[row.id])
 useEffect(()=>{ref.current?.showModal()},[])
 function field(label:string,k:string,type='text',extra:any={}){
 const props={value:v[k]??'',onChange:(e:any)=>V({...v,[k]:e.target.value,autoPrice:k==='total'?false:v.autoPrice}),...extra}
 return <label>{label}{type==='area'?<textarea {...props}/>:<input type={type} {...props}/>}</label>
 }
 const states=v.block?['Blok','Geannuleerd']:['Nieuw','Optie','Vast','Afgewezen','Geannuleerd']
 const debt=!v.block&&v.total!==''&&v.total!=null?Number(v.total)-Number(v.paid||0):null
 return <dialog ref={ref} className="editBooking" onCancel={e=>{e.preventDefault();if(!busy)close()}} aria-label="Verblijf beheren">
 <form onSubmit={e=>{e.preventDefault();if(v.status==='Vast'&&!v.block&&(externalChanged||(external&&(changed||revised)))&&!confirm(external?'Bevestig je dat het contract voor deze gast, datums en bedragen al extern ondertekend is? Een bestaande tekenlink vervalt.':'Externe registratie verwijderen? Bij een ingevuld e-mailadres en actieve mails ontvangt de gast een nieuwe tekenlink.'))return;if(!v.block&&(changed||revised)&&!confirm((revised?(receivedNow?'Ontvangst waarborg registreren':'Aangepaste bevestiging versturen'):decisions[v.status][0])+' voor '+v.name+'?\n'+short(v.start)+' – '+short(v.end)+(v.status==='Vast'?'\nHuur '+money(Number(v.total))+' · Waarborg '+money(v.deposit):'')+'\n'+(v.email?'Bij actieve mails naar '+v.email:'Geen gastmail zonder e-mailadres')))return;save({...v,externalContract:external,deposit:v.deposit==null||v.deposit===''?null:Number(v.deposit),action:v.id?'update':'create',total:v.total==null||v.total===''?null:Number(v.total),paid:v.paid==null||v.paid===''?null:Number(v.paid)})}}>
 <div className="dashLine"><h2>{own?'Eigen verblijf':v.block?'Periode blokkeren':v.id?'Verblijf · '+bookingRef(v.id):'Boeking toevoegen'}</h2><button type="button" disabled={busy} onClick={close} aria-label="Sluiten"><X/></button></div>
 {row.id&&<Documents row={row}/>}
 {!row.block&&<section className="stayOptions"><b>Voor wie is dit verblijf?</b>
 <div role="group" aria-label="Soort verblijf">{[['guest','Gast'],['friends','Vrienden'],['own','Eigen verblijf']].filter(([type])=>!row.id||type!=='own').map(([type,title])=><button type="button" key={type} aria-pressed={(draft.stayType||'guest')===type} onClick={()=>selectStay(type)}>{title}</button>)}</div>
 {friends&&<><label><input type="checkbox" checked={waived} disabled={bondLocked} onChange={e=>V({...draft,waiveBond:e.target.checked,bondState:'open'})}/>Geen waarborg vragen</label><span>{bondLocked?'Er is al een waarborg geregistreerd.':"Pas de huur gerust aan. Vul 0 in voor een gratis verblijf. De eindschoonmaak blijft apart."}</span></>}
 </section>}
 {own&&<div className="bondNotice">Deze periode staat op de website als bezet. Geen huur, waarborg of automatische e-mails. Kies Geannuleerd om de data vrij te geven.</div>}
 {!v.block&&<section className="decisionBox">
 <div className="caseHead"><b>{row.name||'Nieuwe boeking'}</b><span>{row.id?statusTitle(row):'Nog niet opgeslagen'}</span></div>
 <div>{cost?.count||0} nachten · Huur {v.total!=null&&v.total!==''?money(Number(v.total)):'in te vullen'} · {waived?'Geen waarborg':'Waarborg '+(cost?money(v.deposit):'—')}</div>
 <div className="decide" role="group" aria-label="Beslissing over het verblijf">{['Vast','Afgewezen','Geannuleerd'].filter(k=>!(k==='Afgewezen'&&row.status==='Vast')).map(k=><button type="button" key={k} data-choice={k} aria-pressed={v.status===k} onClick={()=>V({...v,status:k})}>{v.status===k?'✓ ':''}{decisions[k][0]}</button>)}</div>
 <div className="caseHead">{row.status!=='Vast'&&<button type="button" className="under" onClick={()=>V({...v,status:'Optie'})}>In optie zetten</button>}{changed&&row.id&&<button type="button" className="under" onClick={()=>V({...v,status:row.status})}>Keuze wissen</button>}</div>
 <div role="status">{changed||revised?<><b>{revised?'Gewijzigde bevestiging':decisions[v.status][0]} · </b>{decisions[v.status][1]}<br/>Controleer de bedragen en sla je keuze op.</>:v.status==='Nieuw'?'Kies hierboven wat je met de aanvraag wilt doen.':'De huidige status is opgeslagen.'}</div>
 {previewMail&&<details className="mailProof"><summary>Bekijk de e-mail voor de gast</summary><p>{!mailConfig.live||!mailConfig.templates[kind].active?'Automatische mail staat uit':previewMail.missing.length?'Nog aan te vullen · '+previewMail.missing.join(', '):'Naar '+v.email}</p><b>{previewMail.subject}</b><p style={{whiteSpace:'pre-line'}}>{previewMail.body}</p></details>}
 {proof&&<small>{proof}</small>}
 </section>}
 {!v.block&&<section className="contractCard">
 <b>Huurcontract</b>
 {v.status==='Vast'&&!row.signedAt&&<label style={{display:'flex',gap:12,alignItems:'center',minHeight:48,cursor:'pointer'}}><input type="checkbox" checked={external} onChange={e=>V({...draft,externalContract:e.target.checked})} style={{width:22,height:22,minHeight:22,flexShrink:0,appearance:'auto',accentColor:'#103b3b'}}/>Contract al extern ondertekend</label>}
 {external&&<span>Bewaar het ondertekende origineel zelf. Na opslaan vervalt de tekenlink. Actieve verblijfsmails blijven volgens planning lopen als er een e-mailadres is. De waarborg registreer je apart.</span>}
 {!external&&<>
 {v.email&&!row.signedAt&&<span>De gast krijgt een PDF en een persoonlijke tekenlink die 14 dagen geldig is. Na ondertekening vind je hier de getekende PDF.</span>}
 <span>{row.signedAt?'Ondertekend op '+localStamp(row.signedAt):row.agreement?'Nog niet ondertekend':row.status==='Vast'&&row.id?'Geen digitaal contract gekoppeld':'Wordt bij goedkeuring naar de gast gestuurd.'}</span></>}
 {v.status==='Vast'&&<span>{waived?'Geen waarborg nodig':v.bondState==='paid'?'Waarborg ontvangen':v.bondState==='returned'?'Waarborg terugbetaald':'Waarborg nog te ontvangen'}</span>}
 {(row.externalAt||row.agreement)&&!externalChanged&&row.status==='Vast'&&<strong>{(row.externalAt||row.signedAt)&&(!row.deposit||['paid','returned'].includes(row.bondState))?'Reservatie definitief':'Reservatie in afwachting'}</strong>}

 {!external&&!row.externalAt&&row.id&&row.status==='Vast'&&v.status==='Vast'&&!row.signedAt&&v.email&&<button type="button" className="cta" disabled={busy||revised} onClick={()=>{if(confirm('Contract met persoonlijke tekenlink versturen naar '+row.email+'? De vorige link vervalt.'))save({...row,action:'update',issueContract:true})}}>{row.agreement?'Contract opnieuw mailen met nieuwe tekenlink':'Contract digitaal versturen'}</button>}
 {!external&&revised&&!receivedNow&&<small>Bij gewijzigde gegevens volgt een nieuw contract. De gast moet dit opnieuw tekenen.</small>}
 {!external&&!v.email&&<small>Vul een e-mailadres in om een tekenlink te versturen.</small>}
 </section>}
 {row.id&&changed&&<button type="submit" className="cta" disabled={busy||(debt!==null&&debt<0)}>{decisions[v.status][0]} en opslaan</button>}
 {v.created&&<span>Ontvangen op {new Date(v.created).toLocaleString('nl-BE',{timeZone:'Europe/Madrid'})}</span>}
 {v.msg&&<blockquote>{v.msg}</blockquote>}
 {v.id&&!v.block&&<div className="dashLine">{row.email&&<a href={'mailto:'+row.email+'?subject='+encodeURIComponent('Casa Maëlys del Sol · '+short(row.start)+' – '+short(row.end))}><Mail size={17}/> Open mailprogramma</a>}{row.phone&&<a href={'tel:'+row.phone.replace(/[^+0-9]/g,'')}><Phone size={17}/> Bel gast</a>}</div>}

 {v.block?<label>Status<select value={v.status} onChange={e=>V({...v,status:e.target.value})}>{states.map(k=><option key={k} value={k}>{titles[k]}</option>)}</select></label>:null}
 <div className="dashPair">{field('Aankomst','start','date',{required:true})}{field('Vertrek','end','date',{required:true,min:v.start?shift(v.start,1):undefined})}</div>
 {!v.block&&<>{field('Naam gast','name','text',{required:true,maxLength:100})}<div className="dashPair">{field('E-mailadres','email','email',{maxLength:200})}{field('Telefoon','phone','tel',{maxLength:40})}</div>
 <label>Gasten<select value={v.n} onChange={e=>V({...v,n:e.target.value})}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>
 {cost&&<div className="priceHelp"><b>Standaardhuur · {money(cost.total)}</b> {cost.reference&&<span>Indicatie op basis van {rates.year}. Controleer het tarief.</span>}<span>{auto?'Pas de huur hieronder aan om korting te geven.':Number(v.total)<cost.total?'Korting · '+money(cost.total-Number(v.total)):'Handmatige huurprijs'}</span>{!auto&&<button type="button" className="under" onClick={()=>V({...v,autoPrice:true})}>Standaardprijs herstellen</button>}</div>}
 <div className="dashPair">{field('Huur excl. schoonmaak en waarborg (€)','total','number',{required:v.status==='Vast',step:0.01,min:0,max:1000000})}{field('Huur ontvangen (€)','paid','number',{step:0.01,min:0,max:1000000})}</div>
 {!waived&&<><div className="dashPair">{field('Terugbetaalbare waarborg (€)','deposit','number',{readOnly:true,step:0.01,min:0,max:1000000,required:true})}<label>Waarborg<select value={v.bondState||'open'} onChange={e=>V({...v,bondState:e.target.value})}><option value="open">Nog te ontvangen</option><option value="paid">Ontvangen</option><option value="returned">Terugbetaald</option></select></label></div>
 <div className="dashHint">Vul alleen de ontvangen huur in bij Huur ontvangen. Bevestigen reserveert de data en verstuurt het betaalverzoek. Kies Ontvangen zodra de waarborg op de rekening staat. De definitieve bevestiging volgt na ondertekening én ontvangst van de waarborg.</div></>}
 {v.status==='Vast'&&<div className="bondNotice" role="status">{!v.email?'Geen e-mailadres ingevuld. Er kan geen mail vertrekken.':v.total==null||v.total===''?'Vul de volledige huur in voor de boekingsmail.':waived?(external?'Geen waarborg nodig':'Geen waarborg · definitief na ondertekening'):v.bondState==='paid'?'Waarborg ontvangen':v.bondState==='returned'?'Waarborg terugbetaald':'Waarborg open · afzonderlijk te betalen'}</div>}
 {v.id&&<button type="button" className="under" onClick={()=>history(row.id)}>E-mailgeschiedenis bekijken</button>}
 <div className="dashHint">{debt!==null&&(debt<0?'Ontvangen bedrag is hoger dan het totaal. ':'Nog te betalen: '+money(debt)+' ')}Handmatige registratie. Er wordt geen betaling uitgevoerd.</div></>}
 {row.id&&row.email&&!row.block&&<Answer row={row} history={history}/>}
 {field('Interne notitie','note','area',{maxLength:1500,rows:2})}
 {error&&<div role="alert">{error}</div>}
 <button className="cta" disabled={busy||(debt!==null&&debt<0)}>{busy?'Even geduld…':!v.block&&revised?(receivedNow?'Ontvangst waarborg opslaan':'Opslaan en opnieuw bevestigen'):!v.block&&changed?decisions[v.status][0]+' en opslaan':v.id?'Wijzigingen opslaan':own?'Eigen verblijf opslaan':v.block?'Periode blokkeren':'Boeking opslaan'}</button>
 {!v.block&&<div className="dashHint">Bij actieve boekingsmails krijgen gasten ook bericht als je afwijst of annuleert. Interne notities blijven privé.</div>}
 {v.id&&past(row)&&<button type="button" className="discard" disabled={busy} onClick={()=>confirm(row.documents?.length?'Ook alle ondertekende contracten van deze boeking worden definitief verwijderd. Download ze eerst als je ze wilt bewaren. Doorgaan?':'Deze registratie en alle bijbehorende gegevens definitief verwijderen?')&&save({...row,action:'delete'})}>Definitief verwijderen</button>}
 </form></dialog>
}
export default function Dashboard(){
 const [year,setYear]=useState(''),[period,setPeriod]=useState(''),[group,setGroup]=useState('Alle')
 const [menu,toggleMenu]=useState(false)
 const resetting=useRef(location.hash.startsWith('#reset='))
 const [opening,setOpening]=useState(!resetting.current)
 const [mailId,MI]=useState('')
 const [rates,setRates]=useState(standardRates)
 const [view,V]=useState('Overzicht')
 const [token,T]=useState(''),[rows,R]=useState<Row[]>([]),[ready,A]=useState(false),[busy,B]=useState(false),[notice,N]=useState(''),[error,F]=useState(''),[edit,E]=useState<Row|null>(null),[filter,G]=useState('Actief'),[query,Q]=useState(''),[date,D]=useState(''),[month,M]=useState(today().slice(0,7)),[sync,Y]=useState('')
 useEffect(()=>{if(ready)read().then(r=>setRates(r.settings)).catch(()=>N('Tarieven niet geladen. Vernieuw de pagina.'))},[ready,view])
 const seq=useRef(0)
 function logout(){seq.current++;V('Overzicht');MI('');T('');A(false);R([]);E(null);B(false);F('');N('');Q('');D('');G('Actief')}
 async function authenticate(data:any){
 return fetch('/auth',{credentials:'same-origin',cache:'no-store',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 }
 async function signout(){
 try{const r=await authenticate({logout:true});if(!r.ok)throw Error();logout()}catch{alert('Afmelden mislukt. Controleer je verbinding en probeer opnieuw.')}
 }
 async function enter(code:string,username:string,remember:boolean){
 B(true);N('')
 try{const r=await authenticate({code,username,remember});if(!r.ok){N(r.status===429?'Te veel pogingen. Probeer over 15 minuten opnieuw.':r.status===403?'E-mailadres of wachtwoord klopt niet. Probeer opnieuw.':'Aanmelden mislukt (HTTP '+r.status+'). Vernieuw de pagina en probeer opnieuw.');return}await refresh(false)}
 catch{N('Controleer je verbinding en probeer opnieuw.')}finally{B(false)}
 }
 useEffect(()=>{document.title='Beheer | Casa Maëlys del Sol';if(!resetting.current)refresh(true).finally(()=>setOpening(false))},[])
 async function refresh(silent=false){
 const id=++seq.current
 try{
 const r=await fetch('/api?beheer',{cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(id!==seq.current)return
 if(r.status===403){logout();if(!silent)N('Je sessie is verlopen. Meld je opnieuw aan.');return}
 if(!r.ok)throw Error()
 const list=(await r.json()).map(unpack)
 if(id!==seq.current)return
 R(list);T("session");A(true);Y(new Date().toLocaleTimeString('nl-BE'));N(x=>x.startsWith('Niet bijgewerkt')||x.startsWith('Ongeldige')?'':x)
 }catch{if(id===seq.current)N('Niet bijgewerkt. Controleer je verbinding en probeer opnieuw.')}
 }
 useEffect(()=>{if(!token)return
 const reload=()=>{if(!document.hidden)refresh()}
 const timer=setInterval(reload,20000)
 window.addEventListener('focus',reload);document.addEventListener('visibilitychange',reload)
 return()=>{clearInterval(timer);window.removeEventListener('focus',reload);document.removeEventListener('visibilitychange',reload)}
 },[token])
 function open(r:Row){F('');E(r)}
 function add(block=false){const start=date||today();open({block,start,end:shift(start,1),status:block?'Blok':'Vast',n:'2'})}
 async function save(data:Row){
 B(true);F('')
 try{
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(r.status===403){logout();return}
 if(!r.ok){F(r.status===422?'Het contract kan niet worden opgesteld. Controleer het e-mailadres, de betaalgegevens en de verblijfgegevens.':r.status===409?'Deze nachten zijn al bezet. Controleer de kalender.':r.status===412?'Ondertussen gewijzigd. Sluit en open de boeking opnieuw.':'Controleer de datums, gastgegevens en bedragen.');await refresh();return}
 E(null);Q('');D('');V(past(data)?'Archief':'Overzicht');G(past(data)?'Archief':'Actief');M(data.start.slice(0,7));N((data as any).issueContract?'Contract aangevraagd. Controleer de verzendstatus bij de e-mails.':data.action==='delete'?'Registratie verwijderd.':'Opgeslagen. De kalender is bijgewerkt.');await refresh()
 }catch{F('Geen verbinding. Controleer het overzicht voor je opnieuw opslaat.')}finally{B(false)}
 }
 if(opening)return <div role="status" style={{minHeight:'100svh',display:'grid',placeContent:'center',textAlign:'center',background:'#fffdf4',color:'#103b3b'}}><Sun size={42} style={{margin:'0 auto 12px',color:'#bc8129'}}/>Casa Beheer openen…</div>
 if(!ready)return <Login enter={enter} busy={busy} notice={notice}/>
 const now=today(),first=new Date(month+'-01T00:00Z')
 const change=(n:number)=>{M(iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1))).slice(0,7));D('')}
 const active=rows.filter(x=>!past(x))
 const arrival=active.filter(r=>r.status==='Vast'&&r.start>=now).sort((a,b)=>a.start.localeCompare(b.start))[0]
 const types=[['Nieuw','Aanvragen'],['Optie','In optie'],['Vast','Boekingen'],['Blok','Geblokkeerd']]
 const on=(r:Row,d:string)=>r.start<=d&&d<r.end
 const filtered=rows.filter(r=>(date?!closed(r)&&(on(r,date)||r.end===date):filter==='Archief'?past(r):!past(r)&&(filter==='Actief'||filter===r.status))&&[bookingRef(r.id),r.name,r.email,r.phone,r.start,r.end,r.note].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>filter==='Archief'?b.start.localeCompare(a.start):Number(b.status==='Nieuw')-Number(a.status==='Nieuw')||a.start.localeCompare(b.start))
 const choose=(k:string)=>{D('');G(k);Q('')}
 const tabs:any[]=[['Overzicht',LayoutDashboard,'Actief'],['Aanvragen',Inbox,'Nieuw'],['Boekingen',BookOpen,'Actief'],['Kalender',CalendarDays,'Actief'],['Contracten',FileText,'Actief'],['Betalingen',Wallet,'Vast'],['Archief',Archive,'Archief'],['Website',PanelTop],['Hoofdfoto’s',Images],['Prijzen',Tags],['Contact',Phone],['E-mails',Mail]]
 const cms=tabs.slice(7,11).some(([t])=>t===view)
 const list=['Aanvragen','Boekingen','Archief','Betalingen'].includes(view)
 const stats=income(rows,year,period)
 const paymentRows=stats.stays.filter(r=>(group==='Alle'||paymentGroup(r)===group)&&[bookingRef(r.id),r.name,r.email,r.phone].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.start.localeCompare(b.start))
 function periodChange(y:string,m:string){setYear(y);setPeriod(m);setGroup('Alle');Q('')}
 function navigate(t:string,k:string){toggleMenu(false);V(t);choose(k||'Actief');N('');window.scrollTo(0,0)}
 return <div className="owner console">
 <div className="rail"><div className="brand"><Sun size={33}/><span>Casa Maëlys<br/><small>Del Sol · Beheer</small></span></div>
 <button type="button" className="mobileMenu" aria-expanded={menu} aria-controls="beheer-menu" onClick={()=>toggleMenu(!menu)}>{menu?'Menu sluiten':'Menu openen'}</button>
 <div id="beheer-menu" data-open={menu} className="navscroll">{tabs.map(([t,Icon,k],i)=><button key={t} aria-current={view===t?'page':undefined} onClick={()=>navigate(t,k)}><Icon size={19}/>{t}{i===1&&<b>{active.filter(x=>x.status==='Nieuw').length}</b>}</button>)}</div>
 {!menu&&<div className="quickCasa">{tabs.slice(1,4).map(([t,,k])=><button type="button" key={t} aria-current={view===t?'page':undefined} onClick={()=>navigate(t,k)}>{t}</button>)}</div>}
 <Install/>
 <a href="/" target="_blank" rel="noopener"><ExternalLink size={17}/>Website bekijken</a></div>
 <div className="desk">
 <div className="dashLine topbar"><div><small>Casa Maëlys del Sol</small><h1>{view}</h1></div><div className="util"><button onClick={()=>refresh()}><RefreshCw size={17}/>Vernieuwen</button><button onClick={()=>{if(!document.querySelector('.studio .cta:enabled')||confirm('Afmelden en niet-gepubliceerde wijzigingen verliezen?')){signout()}}}><LogOut size={17}/>Afmelden</button></div></div>
 <div hidden={!cms}><Studio token={token} mode={cms?view:'Contact'}/></div>
 <div hidden={view!=='E-mails'}><Mailbox active={view==='E-mails'} token={token} rows={rows} open={open} booking={mailId} clear={()=>MI('')}/></div>
 {!cms&&view!=='E-mails'&&<>
 <div className="dashLine"><span>Bijgewerkt om {sync}</span><div className="util"><button className="cta" onClick={()=>add()}><Plus size={18}/>Boeking toevoegen</button><button onClick={()=>add(true)}><Lock size={16}/>Blokkeren</button></div></div>
 {notice&&<p role="status">{notice}</p>}
 {view==='Contracten'?<Records rows={rows} open={open}/>:<>
 {view==='Overzicht'&&<button className="openIncome" onClick={()=>navigate('Betalingen','Vast')}>Huurinkomsten per maand en jaar <b>Bekijk betalingen</b></button>}
 {view==='Betalingen'&&<IncomeView rows={rows} current={now.slice(0,4)} year={year} month={period} change={periodChange} group={group} filter={(k:string)=>{setGroup(k);Q('')}}/>}
 {['Overzicht','Kalender','Boekingen'].includes(view)&&<div className="metrics">{types.map(([k,label])=><button key={k} aria-pressed={!date&&filter===k} onClick={()=>choose(k)}><strong>{active.filter(x=>x.status===k).length}</strong>{label}</button>)}</div>}
 <div className={'workspace '+(list?'listing':view==='Kalender'?'widecal':'')}><div><div className="planner">
 <div className="dashLine"><button onClick={()=>change(-1)}>Vorige</button><b>{first.toLocaleDateString('nl-BE',{month:'long',year:'numeric',timeZone:'UTC'})}</b><button onClick={()=>change(1)}>Volgende</button></div>
 <div className="monthGrid">{'Ma Di Wo Do Vr Za Zo'.split(' ').map(s=><span key={s}>{s}</span>)}{Array.from({length:31},(_,i)=>{
 const d=shift(month+'-01',i);if(!d.startsWith(month))return null
 const entries=rows.filter(r=>!closed(r)&&on(r,d)),state=entries.find(held)?.status||entries[0]?.status||''
 const half=halves(rows.filter(held),d)
 return <button key={d} data-state={state} data-am={half.left} data-pm={half.right} data-split={half.split} title={short(d)+half.label} aria-label={short(d)+half.label+' '+(titles[state]||'Vrij')} aria-pressed={date===d} aria-current={d===now?'date':undefined} style={{gridColumnStart:i?undefined:(first.getUTCDay()+6)%7+1}} onClick={()=>{D(date===d?'':d);Q('');G('Actief');if(date!==d&&innerWidth<800)document.querySelector('.inbox')?.scrollIntoView({block:'start'})}}><span>{i+1}</span></button>
 })}</div>
 <div className="dashKey">{types.map(([k,label])=><span key={k} data-state={k}>{label}</span>)}</div>
 <p>Links staat de ochtend, rechts de namiddag. Klik op een wisseldag om beide verblijven te zien. Alleen aanvragen in het geel laten de nachten vrij.</p>
 <button className="under" onClick={()=>{M(now.slice(0,7));choose('Actief')}}>Naar deze maand</button>
 </div>{arrival&&<button className="arrival" onClick={()=>open(arrival)}><CalendarDays/>Volgende aankomst<br/>{short(arrival.start)} · {arrival.name}</button>}</div>
 <div className="inbox"><div className="dashLine"><h2>{view==='Betalingen'?'Geboekte verblijven':date?short(date):filter==='Actief'?'Alle verblijven':filter==='Archief'?'Archief':titles[filter]}</h2>{!list&&<div className="util"><button onClick={()=>choose('Actief')}>Alle actieve</button><button onClick={()=>choose('Archief')}>Archief</button></div>}</div>
 <label className="lookup"><Search size={18}/><input aria-label="Zoek in boekingen" type="search" placeholder="Naam, boekingsnummer, mail of tel." value={query} onChange={e=>Q(e.target.value)}/></label>
 {date&&<div className="dashLine"><button onClick={()=>add()}>Boek vanaf deze dag</button><button onClick={()=>add(true)}>Blokkeer deze dag</button></div>}
 {!(view==='Betalingen'?paymentRows:filtered).length&&<p className="empty">{rows.length?'Geen resultaten voor deze selectie.':'Nog geen boekingen. Nieuwe aanvragen van de website verschijnen hier automatisch.'}</p>}
 {(view==='Betalingen'?paymentRows:filtered).map(r=><button className="booking" key={r.id} onClick={()=>open(r)}>
 <span className="badge" data-state={r.status}>{statusTitle(r)}</span><b>{r.stayType==='friends'&&'Vrienden · '}{r.name}{!r.block&&<small style={{display:"block"}}>{bookingRef(r.id)}</small>}</b>
 <span>{short(r.start)} – {short(r.end)}</span><span>{nights(r.start,r.end)} {nights(r.start,r.end)===1?'nacht':'nachten'}{!r.block&&' · '+r.n+(r.n==='1'?' gast':' gasten')}</span>
 {r.externalAt&&<span>Contract extern ondertekend</span>}{r.agreement&&<span>{r.signedAt?'Contract ondertekend':'Contract nog te tekenen'}</span>}
 {r.waiveBond?<span>Geen waarborg</span>:!r.block&&<span>Waarborg {money(r.deposit??estimate(r.start,r.end,rates)?.deposit??0)} · {r.bondState==='paid'?'ontvangen':r.bondState==='returned'?'terugbetaald':'open'}</span>}{!r.block&&r.total==null&&<span>Standaardhuur {money(estimate(r.start,r.end,rates)?.total??0)}</span>}{r.total!=null&&<span>Huur {money(r.total)} · Ontvangen {money(r.paid||0)} · Openstaand: {money(r.total-(r.paid||0))}</span>}
 {view==='Betalingen'&&<strong>Huur · {paymentGroup(r)}</strong>}
 {r.msg&&<span className="excerpt">{r.msg}</span>}<u>{r.status==='Nieuw'?'Aanvraag beoordelen':r.status==='Vast'?r.block?'Blokkering beheren':r.signedAt?'Getekend contract en betaling bekijken':r.agreement?'Tekenlink en betaling beheren':'Contract versturen of boeking beheren':'Bekijken en wijzigen'}</u></button>)}</div></div>
 </>}
 </>}
 {edit&&<Editor rates={rates} history={(id:string)=>{E(null);MI(id);V('E-mails')}} row={edit} close={()=>E(null)} busy={busy} save={save} error={error}/>}</div></div>
}





