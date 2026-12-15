import {useState} from 'react'
import {Eye,EyeOff,LockKeyhole,Sun} from 'lucide-react'
export default function Login({enter,busy,notice}:any){
 const [show,S]=useState(false)
 return <div className="portal"><div className="portalPhoto"><div><Sun size={46} strokeWidth={1.3}/><small>Villamartín · Orihuela Costa</small><h1>Casa Maëlys<br/><em>del Sol</em></h1></div></div>
 <div className="portalSide"><form onSubmit={e=>{e.preventDefault();enter(String(new FormData(e.currentTarget).get('code')).trim())}}>
 <img src="/beelden/casa.webp" alt="Casa Maëlys del Sol"/><small><LockKeyhole size={15}/> Privé voor eigenaars</small><h2>Welkom terug</h2>
 <p>Meld je aan om je boekingen, gasten en website te beheren.</p>
 <label htmlFor="access">Beheercode</label><div className="passbox"><input id="access" name="code" type={show?'text':'password'} placeholder="Vul je beheercode in" autoComplete="current-password" required maxLength={256}/><button type="button" aria-label={show?'Code verbergen':'Code tonen'} aria-pressed={show} onClick={()=>S(!show)}>{show?<EyeOff/>:<Eye/>}</button></div>
 {notice&&<p role="alert">{notice}</p>}
 <button type="submit" className="cta" disabled={busy}>{busy?'Even geduld…':'Aanmelden'}</button>
 <p>Je blijft maximaal 8 uur aangemeld. Meld je af als je dit toestel deelt.</p>
 <a className="under" href="/">Terug naar de website</a></form></div></div>
}
