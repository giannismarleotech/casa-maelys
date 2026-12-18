import Install from './install'
import {useState,useEffect} from 'react'
import {Eye,EyeOff,LockKeyhole,Sun} from 'lucide-react'
export default function Login({enter,busy,notice}:any){
 const [show,S]=useState(false)
 const [token,K]=useState(()=>location.hash.startsWith('#reset=')?location.hash.slice(7):'')
 const [mode,M]=useState(token?'checking':'login'),[note,N]=useState(''),[working,W]=useState(false)
 const reset=mode==='reset',login=mode==='login'
 const [address,A]=useState(''),[length,L]=useState(0),[match,H]=useState('')
 function change(next:string){M(next);S(false);N('');K('');L(0);H('')}
 useEffect(()=>{
 if(!token)return
 history.replaceState(null,'','/beheer')
 let active=true
 fetch('/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'checkReset',token}),signal:AbortSignal.timeout(10000)})
 .then(r=>{if(active)M(r.status===410||r.status===400?'expired':'reset')})
 .catch(()=>{if(active)M('reset')})
 return ()=>{active=false}
 },[])
 function hint(e:any){
 if(!reset)return
 const f=new FormData(e.currentTarget),a=String(f.get('code')||'').trim(),b=String(f.get('repeat')||'').trim()
 L(a.length);H(!b?'':a===b?'De wachtwoorden komen overeen.':'De wachtwoorden verschillen.');N('')
 }
 async function submit(e:any){
 e.preventDefault()
 const form=new FormData(e.currentTarget),username=String(form.get('username')||'').trim(),password=String(form.get('code')||'').trim()
 if(!reset){A(username);if(!username||!e.currentTarget.elements.username.validity.valid){N('Vul een geldig e-mailadres in.');return}}
 if(login&&!password){N('Vul je dashboardwachtwoord in.');return}
 if(login){N('');return enter(password,username,form.has('remember'))}
 if(reset&&password.length<14){N('Je wachtwoord is te kort. Kies minstens 14 tekens.');return}
 if(reset&&password!==String(form.get('repeat')).trim()){N('Vul twee keer hetzelfde wachtwoord in.');return}
 W(true);N('')
 try{
 const r=await fetch('/auth',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify(reset?{action:'reset',token,password}:{action:'forgot',username})})
 if(reset&&r.status===410){change('expired');return}
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json')){N('Dit lukte niet. Probeer het over een minuut opnieuw.');return}
 const result=await r.json()
 if(reset){if(result.username)A(result.username);change('done')}else change('sent')
 }catch{N('Controleer je verbinding en probeer opnieuw.')}finally{W(false)}
 }
 return <div className="portal"><div className="portalPhoto"><div><Sun size={46} strokeWidth={1.3}/><small>Villamartín · Orihuela Costa</small><h1>Casa Maëlys<br/><em>del Sol</em></h1></div></div>
 <div className="portalSide"><form key={mode} noValidate onInput={hint} onSubmit={submit}>
 <img src="/beelden/casa.webp" alt="Casa Maëlys del Sol"/><small><LockKeyhole size={15}/> Privé voor eigenaars</small>
 {mode==='checking'?<p role="status">We controleren de link…</p>:!login&&!reset&&mode!=='forgot'?<>
 <h2>{mode==='done'?'Wachtwoord opgeslagen':mode==='sent'?'Controleer je inbox':'Link niet meer geldig'}</h2>
 <p role="status" style={{overflowWrap:'anywhere'}}>{mode==='done'?'Meld je aan met '+address+' en je nieuwe wachtwoord. De link is nu gebruikt.':mode==='sent'?'Als '+address+' bij een beheeraccount hoort, ontvang je een mail met als onderwerp “Nieuw wachtwoord voor Casa Maëlys del Sol”. Controleer ook je spam. Binnen 10 minuten krijg je geen tweede mail. Gebruik de meest recente link.':'Deze link is al gebruikt, verlopen of onvolledig. Heb je al een wachtwoord ingesteld? Dan kun je je meteen aanmelden.'}</p>
 {mode!=='done'&&<button type="button" className="cta" onClick={()=>change('forgot')}>{mode==='sent'?'E-mailadres controleren':'Nieuwe link aanvragen'}</button>}
 <button type="button" className={mode==='done'?'cta':'under'} onClick={()=>change('login')}>Naar aanmelden</button>
 </>:<>
 <h2>{login?'Welkom terug':reset?'Nieuw wachtwoord':'Wachtwoord vergeten?'}</h2>
 <p>{login?'Meld je aan om je boekingen, gasten en website te beheren.':reset?'Kies een uniek wachtwoord van minstens 14 tekens. Je wordt op alle apparaten afgemeld.':'Vul het e-mailadres van je dashboard in. We sturen een eenmalige link naar het vaste hersteladres. De link vervalt na 30 minuten.'}</p>
 {!reset&&<><label htmlFor="user">E-mailadres</label><div className="passbox"><input type="email" defaultValue={address} name="username" id="user" required autoComplete="username" placeholder="Je e-mailadres" maxLength={150}/></div></>}
 {(login||reset)&&<><label htmlFor="access">{reset?'Nieuw wachtwoord':'Wachtwoord dashboard'}</label><div className="passbox"><input id="access" name="code" type={show?'text':'password'} placeholder="Je dashboardwachtwoord" autoComplete={reset?'new-password':'current-password'} required minLength={reset?14:1} maxLength={256}/><button type="button" aria-label={show?'Wachtwoord verbergen':'Wachtwoord tonen'} aria-pressed={show} onClick={()=>S(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></>}
 {reset&&<><p aria-live="polite">{length<14?length+" van 14 tekens":"Minimale lengte bereikt"}</p><label htmlFor="again">Herhaal je wachtwoord</label><div className="passbox"><input id="again" name="repeat" type={show?"text":"password"} autoComplete="new-password" required minLength={14} maxLength={256}/></div></>}
 {reset&&match&&<p role="status">{match}</p>}
 {login&&<label style={{display:'flex',alignItems:'center',gap:12,minHeight:48,cursor:'pointer',lineHeight:1.4}}><input type="checkbox" name="remember" defaultChecked={!!(navigator as any).standalone||window.matchMedia('(display-mode: standalone)').matches} style={{width:22,height:22,minHeight:22,flexShrink:0,margin:0,accentColor:'#103b3b',appearance:'auto'}}/>30 dagen aangemeld blijven op dit toestel</label>}
 {(note||login&&notice)&&<p role="alert">{note||notice}</p>}
 <button type="submit" className="cta" disabled={busy||working}>{busy||working?'Even geduld…':login?'Aanmelden':reset?'Wachtwoord opslaan':'Herstellink aanvragen'}</button>
 <button type="button" className="under" disabled={working||busy} onClick={e=>{if(!reset)A(e.currentTarget.form?.elements.namedItem('username') instanceof HTMLInputElement?(e.currentTarget.form.elements.namedItem('username') as HTMLInputElement).value:'');change(login?'forgot':'login')}}>{login?'Wachtwoord vergeten?':'Terug naar aanmelden'}</button>
 {login&&<p>Vink dit alleen aan op je eigen toestel. Zonder vinkje blijf je maximaal 8 uur aangemeld.</p>}
 </>}{login&&<Install/>}<a className="under" href="/">Terug naar de website</a></form></div></div>
}


