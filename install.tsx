import {useRef} from 'react'
import {Smartphone} from 'lucide-react'
let prompt:any
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('beforeinstallprompt',e=>{prompt=e})
 window.addEventListener('appinstalled',()=>{prompt=null})
}
export default function Install(){
 const dialog=useRef<HTMLDialogElement>(null)
 if(typeof navigator==='undefined'||(navigator as any).standalone)return null
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 async function add(){
  if(prompt){const event=prompt;prompt=null;try{await event.prompt();return}catch{}}
  dialog.current?.showModal()
 }
 return <div className="addCasa"><button type="button" onClick={add}><Smartphone size={18}/>Op beginscherm zetten</button>
 <dialog ref={dialog} aria-label="Casa Beheer toevoegen">
 <strong>Casa Beheer</strong>
 <p>{apple?'Open deze pagina in Safari. Tik op Delen (soms onder …) en kies ‘Zet op beginscherm’. Laat ‘Open als webapp’ aan als je die optie ziet en tik op ‘Voeg toe’.':'Open deze pagina in Chrome op Android. Tik op ⋮ en kies ‘Toevoegen aan startscherm’. Kies ‘Installeren’ of ‘Snelkoppeling maken’ en bevestig.'}</p>
 <p>Via het zonnetje op je beginscherm open je meteen het beheer. Je hebt internet nodig.</p>
 <button type="button" onClick={()=>dialog.current?.close()}>Sluiten</button></dialog></div>
}
