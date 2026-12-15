import {useEffect,useState} from 'react'
import {htmlMail,renderMail} from './letters.js'
export default function Answer({row,history}:any){
 const [state,S]=useState<any>(),[text,T]=useState(''),[msg,N]=useState(''),[busy,B]=useState(false),[id,I]=useState(()=>crypto.randomUUID())
 useEffect(()=>{let mounted=true;fetch('/api?mails&booking='+encodeURIComponent(row.id),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{if(mounted)S(x)}).catch(()=>N('De e-mailinstellingen konden niet laden.'));return()=>{mounted=false}},[row.id])
 if(!state)return <p>{msg||'Mailinstellingen laden…'}</p>
 const m=renderMail(state.config,11,{...row,antwoord:text.trim()||'Hier verschijnt je antwoord.'})
 const enabled=state.connected&&state.config.live&&state.config.templates[11]?.active
 async function send(){
 if(!confirm('Dit antwoord nu naar '+row.email+' sturen?'))return
 B(true);N('')
 try{
 const r=await fetch('/api?mails',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'answer',id:row.id,version:state.version,revision:row.info,answer:text.trim(),once:id})})
 if(r.ok){N('Antwoord aangeboden voor verzending. Bekijk de status bij E-mailgeschiedenis.');T('');I(crypto.randomUUID())}
 else N(r.status===409?'Controleer de verzendgeschiedenis en open deze boeking opnieuw.':r.status===428?'Verzending staat uit.':'Controleer het sjabloon en het e-mailadres.')
 }catch{N('Verbinding onderbroken. Kijk in de verzendgeschiedenis voordat je opnieuw verstuurt.')}finally{B(false)}
 }
 return <details className="answerBox"><summary>Antwoorden aan {row.email}</summary>
 <p>Je antwoord gebruikt de opgeslagen reisgegevens. Sla wijzigingen eerst op. De aanhef en afsluiting worden automatisch toegevoegd.</p>
 {!enabled&&<div role="status">Verzending uit. Controleer Brevo en activeer het sjabloon Persoonlijk antwoord bij E-mails.</div>}
 <label>Je antwoord<textarea value={text} onChange={e=>T(e.target.value)} rows={5} maxLength={4000} placeholder="Schrijf hier je bericht…"/></label>
 <iframe title="Voorbeeld van je antwoord" sandbox="" srcDoc={htmlMail(m)}/>
 {m.missing.length>0&&<p>Vul aan: {m.missing.join(', ')}</p>}
 <button type="button" className="cta" disabled={busy||!enabled||!text.trim()||!!m.missing.length} onClick={send}>Antwoord versturen</button>
 <div role="status">{msg}</div></details>
}
