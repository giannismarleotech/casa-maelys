import {useState,useEffect} from 'react'
import {Eye,EyeOff,LockKeyhole,Sun} from 'lucide-react'
export default function Login({enter,busy,notice}:any){
 const [show,S]=useState(false)
 const [token,K]=useState(()=>location.hash.startsWith('#reset=')?location.hash.slice(7):'')
 const [mode,M]=useState(token?'reset':'login'),[note,N]=useState(''),[working,W]=useState(false)
 const reset=mode==='reset',login=mode==='login'
 useEffect(()=>{if(token)history.replaceState(null,'','/beheer')},[])
 async function submit(e:any){
 e.preventDefault()
 const form=new FormData(e.currentTarget),username=String(form.get('username')||'').trim(),password=String(form.get('code')||'').trim()
 if(login){N('');return enter(password,username)}
 if(reset&&(password.length<14||password!==String(form.get('repeat')).trim())){N('Kies minstens 14 tekens en vul tweemaal hetzelfde wachtwoord in.');return}
 W(true);N('')
 try{
 const r=await fetch('/api?session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(reset?{action:'reset',token,password}:{action:'forgot',username})})
 if(r.status===503){N('Herstelmail is nog niet beschikbaar. Neem contact op met de beheerder.');return}
 if(!r.ok){N(reset?'De link is ongeldig of verlopen. Vraag een nieuwe aan.':'Het verzoek is mislukt. Probeer opnieuw.');return}
 N(reset?'Wachtwoord aangepast. Meld je opnieuw aan.':'Als het adres klopt, ontvang je binnen enkele minuten een link op het vaste hersteladres. Controleer ook je spammap.')
 K('');M('login')
 }catch{N('Controleer je verbinding en probeer opnieuw.')}finally{W(false)}
 }
 return <div className="portal"><div className="portalPhoto"><div><Sun size={46} strokeWidth={1.3}/><small>Villamartín · Orihuela Costa</small><h1>Casa Maëlys<br/><em>del Sol</em></h1></div></div>
 <div className="portalSide"><form key={mode} onSubmit={submit}>
 <img src="/beelden/casa.webp" alt="Casa Maëlys del Sol"/><small><LockKeyhole size={15}/> Privé voor eigenaars</small>
 <h2>{login?'Welkom terug':reset?'Nieuw wachtwoord':'Wachtwoord vergeten?'}</h2>
 <p>{login?'Meld je aan om je boekingen, gasten en website te beheren.':reset?'Kies een uniek wachtwoord van minstens 14 tekens. Je wordt op alle apparaten afgemeld.':'Vul het e-mailadres van je dashboard in. We sturen een eenmalige link naar het vaste hersteladres. De link vervalt na 30 minuten.'}</p>
 {!reset&&<><label htmlFor="user">E-mailadres</label><div className="passbox"><input type="email" name="username" id="user" required autoComplete="username" placeholder="Je e-mailadres" maxLength={150}/></div></>}
 {(login||reset)&&<><label htmlFor="access">{reset?'Nieuw wachtwoord':'Wachtwoord dashboard'}</label><div className="passbox"><input id="access" name="code" type={show?'text':'password'} placeholder="Je dashboardwachtwoord" autoComplete={reset?'new-password':'current-password'} required minLength={reset?14:1} maxLength={256}/><button type="button" aria-label={show?'Wachtwoord verbergen':'Wachtwoord tonen'} aria-pressed={show} onClick={()=>S(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></>}
 {reset&&<><label htmlFor="again">Herhaal je wachtwoord</label><div className="passbox"><input id="again" name="repeat" type="password" autoComplete="new-password" required minLength={14} maxLength={256}/></div></>}
 {(note||login&&notice)&&<p role="status">{note||notice}</p>}
 <button type="submit" className="cta" disabled={busy||working}>{busy||working?'Even geduld…':login?'Aanmelden':reset?'Wachtwoord opslaan':'Herstellink aanvragen'}</button>
 <button type="button" className="under" disabled={working||busy} onClick={()=>{M(login?'forgot':'login');S(false);N('');K('')}}>{login?'Wachtwoord vergeten?':'Terug naar aanmelden'}</button>
 {login&&<p>Je blijft maximaal 8 uur aangemeld. Meld je af als je dit toestel deelt.</p>}
 <a className="under" href="/">Terug naar de website</a></form></div></div>
}
