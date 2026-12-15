export const sender='info@casamaelysdelsol.be'
export const home='https://casamaelysdelsol.be'
export const names=['Aanvraag ontvangen','Optie en voorschot','Boeking bevestigd','Openstaand saldo','Praktische informatie','Aankomst','Vertrek','Bedankt en feedback','Melding aan eigenaar','Aanvraag afgewezen','Annulering','Persoonlijk antwoord']
export const triggers=['Nieuwe aanvraag','Status In optie','Bevestigd en betaling geregistreerd','voor aankomst','voor aankomst','voor aankomst','voor vertrek','na vertrek','Nieuwe aanvraag · naar eigenaar','Status Afgewezen','Status Geannuleerd','Vanuit de boekingsfiche']
const subjects=['We hebben je aanvraag ontvangen','Jouw optie bij Casa Maëlys del Sol','Je verblijf is bevestigd','Het saldo van je verblijf','Binnenkort in Villamartín','Welkom bij Casa Maëlys del Sol','Goed om te weten voor je vertrek','Hoe was je verblijf?','Nieuwe aanvraag van {naam}','Je aanvraag voor {aankomst}','Annulering van je verblijf','Re: je verblijf van {aankomst} tot {vertrek}']
const bodies=[
'Bedankt voor je aanvraag voor {gasten} van {aankomst} tot {vertrek}. We kijken de kalender en de prijs na en nemen per mail contact met je op.\n\nJe datums zijn nog niet gereserveerd. Je hoeft nu niets te betalen. Wil je iets wijzigen? Antwoord gerust op deze mail.\n\nInchecken vanaf 14.00 uur op de aankomstdag. Uitchecken uiterlijk om 10.00 uur op de vertrekdag.',
'We houden {aankomst} tot {vertrek} voor je in optie. Het afgesproken totaal voor {gasten} is {totaal}, exclusief eindschoonmaak en waarborg.\n\nVoorschot: {voorschot}.\n{betaling}\n\nZodra we je voorschot ontvangen, sturen we je de definitieve bevestiging.',
'Je boeking voor {gasten} is definitief. Je kunt op {aankomst} vanaf 14.00 uur inchecken. Op {vertrek} check je uiterlijk om 10.00 uur uit.\n\nHuur exclusief eindschoonmaak en waarborg: {totaal}\nOntvangen: {betaald}\nNog te betalen: {saldo}\n\nVoor je aankomst bezorgen we je de praktische informatie.',
'Voor je verblijf van {aankomst} tot {vertrek} staat nog {saldo} open, exclusief eindschoonmaak en waarborg.\n\n{betaling}\n\nHeb je intussen betaald? Laat het ons even weten, dan kijken we het na.',
'Op {aankomst} verwelkomen we je in Villamartín.\n\nAdres: {adres}\nParkeren: {parking}\n\nOp de dag van aankomst kun je vanaf 14.00 uur inchecken. Op de dag van vertrek check je uiterlijk om 10.00 uur uit. We hebben ruimte voor maximaal vier personen. Binnen roken, feesten en huisdieren zijn niet toegestaan.\n\nHeb je nog een vraag over je reis? Antwoord gerust op deze mail.',
'Je kunt op {aankomst} vanaf 14.00 uur naar binnen. Bewaar deze mail voor onderweg.\n\nAdres: {adres}\nSleutels: {sleutels}\nParking: {parking}\nWifi: {wifi}\n\nGeniet van je vakantie onder de Spaanse zon!',
'We hopen dat je genoten hebt van je verblijf. Op {vertrek} vragen we je om uiterlijk om 10.00 uur uit te checken.\n\n{uitchecken}\n\nAls alles in orde is, krijg je de waarborg binnen enkele dagen na de controle terug.',
'Bedankt dat je voor Casa Maëlys del Sol koos. We hopen dat je goed bent thuisgekomen.\n\nHoe was je vakantie? Antwoord gerust met je favoriete moment of een tip voor ons. We lezen je bericht graag.',
'Er is een nieuwe aanvraag van {naam} voor {gasten}.\n\nAankomst: {aankomst}\nVertrek: {vertrek}\nE-mail: {email}\n\nBekijk de aanvraag en het bericht in het dashboard: {dashboard}\nDe datums zijn nog vrij.',
'Bedankt voor je interesse. Helaas kunnen we je aanvraag voor {aankomst} tot {vertrek} niet bevestigen. Laat gerust weten of we andere datums voor je mogen nakijken.',
'We bevestigen de annulering van je verblijf van {aankomst} tot {vertrek}. Heb je een vraag over de verdere afhandeling? Antwoord gerust op deze mail.',
'{antwoord}'
]
export const initial={live:false,details:{betaling:'',adres:'',parking:'Ondergrondse privéparking, plaats 75.',sleutels:'',wifi:'',uitchecken:''},templates:subjects.map((subject,i)=>({subject,body:i===8?bodies[i]:'Dag {naam},\n\n'+bodies[i]+(i<=5?'\n\nDe eindschoonmaak betaal je apart ter plaatse aan de sleutelbeheerder (keyholder).':'')+'\n\nZonnige groeten,\nCasa Maëlys del Sol',active:true,days:[0,0,0,30,7,1,1,1,0,0,0,0][i]}))}
export const sample={name:'Lotte',n:'2',start:'2027-07-12',end:'2027-07-19',antwoord:"Hier komt je persoonlijke antwoord.",total:825,paid:250,deposit:250,email:'voorbeeld@example.org'}
export const tokens=['antwoord','naam','gasten','aankomst','vertrek','email','totaal','voorschot','betaald','saldo','dashboard',...Object.keys(initial.details)]
export function renderMail(config,i,r){
 const format=x=>x==null?'':new Intl.NumberFormat('nl-BE',{style:'currency',currency:'EUR'}).format(x)
 const date=x=>x.split('-').reverse().join('/')
 const values={...config.details,antwoord:r.antwoord,naam:r.name,gasten:r.n+(r.n==='1'?' gast':' gasten'),aankomst:date(r.start),vertrek:date(r.end),email:r.email,totaal:format(r.total),voorschot:format(r.deposit),betaald:format(r.paid||0),saldo:format(r.total==null?null:r.total-(r.paid||0)),dashboard:home+'/beheer'}
 const missing=new Set()
 const replace=s=>s.replace(/\{([^{}]*)\}/g,(m,k)=>{if(!tokens.includes(k)||!values[k]?.trim()){missing.add(k);return m}return String(values[k])})
 const t=config.templates[i],subject=replace(t.subject).replace(/[\r\n]/g,' '),body=replace(t.body)
 return {subject,body,missing:[...missing]}
}
export function htmlMail(m){
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 return '<div style="background:#faf4e9;padding:20px"><div style="max-width:580px;margin:auto;background:white;color:#153f42;font:16px/1.65 Arial,sans-serif"><div style="text-align:center;padding:18px"><img width="132" alt="Casa Maëlys del Sol" src="'+home+'/beelden/casa.webp"></div><img width="580" style="width:100%;height:auto" alt="Het zonneterras" src="'+home+'/beelden/61-960.webp"><div style="padding:24px"><div style="font:12px Arial;letter-spacing:2px;color:#a34825">VILLAMARTÍN · COSTA BLANCA</div><h2 style="color:#153f42;font:28px Georgia">'+esc(m.subject)+'</h2>'+esc(m.body).replaceAll('\n','<br>')+'</div><div style="background:#153f42;color:white;padding:20px;text-align:center">Casa Maëlys del Sol · Villamartín<br><a style="color:#ffe3a7" href="mailto:'+sender+'">'+sender+'</a></div></div></div>'
}
