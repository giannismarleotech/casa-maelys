import {Clock3,Brush} from 'lucide-react'
import {cfg} from './content'
export default function Arrival({timesOnly=false}:{timesOnly?:boolean}){
 return <div className="arrivalInfo">
 <div><Clock3 size={21}/><span><b>Inchecken</b>Op de dag van aankomst vanaf 14.00 uur</span></div>
 <div><Clock3 size={21}/><span><b>Uitchecken</b>Op de dag van vertrek uiterlijk om 10.00 uur</span></div>
 {!timesOnly&&<div><Brush size={21}/><span><b>Eindschoonmaak · €{cfg.clean}</b>Je betaalt dit bedrag apart ter plaatse aan de sleutelbeheerder (keyholder).</span></div>}
 </div>
}
