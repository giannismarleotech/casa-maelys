import {address,hostNote,guideUrl,checkout,welcome} from './guide.js'
export const sender='info@casamaelysdelsol.be'
export const ownerInbox='casamaelysdelsol@gmail.com'
export const home='https://casamaelysdelsol.be'
export const names=['Aanvraag ontvangen','Reservatie in optie','Boeking bevestigd','Openstaand saldo','Praktische informatie','Aankomst','Vertrek','Bedankt en feedback','Melding aan eigenaar','Aanvraag afgewezen','Annulering','Persoonlijk antwoord']
export const triggers=['Nieuwe aanvraag','Status In optie','Status Bevestigd','voor aankomst','voor aankomst','voor aankomst','voor vertrek','na vertrek','Nieuwe aanvraag · naar eigenaar','Status Afgewezen','Status Geannuleerd','Vanuit de boekingsfiche']
const subjects=['We hebben je aanvraag ontvangen','Jouw optie bij Casa Maëlys del Sol','{boekingsstatus}','Het saldo van je verblijf','Binnenkort in Villamartín','Welkom bij Casa Maëlys del Sol','Goed om te weten voor je vertrek','Hoe was je verblijf?','Nieuwe aanvraag van {naam}','Je aanvraag voor {aankomst}','Annulering van je verblijf','Re: je verblijf van {aankomst} tot {vertrek}']
const bodies=[
'Bedankt voor je aanvraag voor {gasten} van {aankomst} tot {vertrek}. We kijken de kalender en de prijs na en nemen per mail contact met je op.\n\nJe datums zijn nog niet gereserveerd. Je hoeft nu niets te betalen. Wil je iets wijzigen? Antwoord gerust op deze mail.\n\nInchecken vanaf 14.00 uur op de aankomstdag. Uitchecken uiterlijk om 10.00 uur op de vertrekdag.',
'We houden {aankomst} tot {vertrek} voor je in optie. Je hoeft nu nog niets te betalen. Bij bevestiging ontvang je de betaalgegevens.',
'Wat fijn dat je voor Casa Maëlys del Sol kiest! Je boeking voor {gasten} van {aankomst} tot {vertrek} {beslissing}\n\n{directbetaling}\n\n{borgstatus}\n\n{overschrijving}\n\nHuur: {totaal}\nHuur ontvangen: {betaald}\nHuur nog te betalen: {saldo}\n{betaaltermijn}\n\nInchecken kan vanaf 14.00 uur. Uitchecken doe je uiterlijk om 10.00 uur.\n\n' + hostNote + '',
'Je verblijf van {aankomst} tot {vertrek} komt dichterbij. We sturen je graag nog even het overzicht van je betaling.\n\n{directbetaling}\n\nHuur nog te betalen: {saldo}\n{borgstatus}\n\n{betaaltermijn}\n\n{overschrijving}\n\nHeb je intussen al betaald? Dan hoef je niets meer te doen. Bij vragen mag je gewoon op deze mail antwoorden.',
'Op {aankomst} verwelkomen we je in Villamartín.\n\nAdres: {adres}\nParkeren: {parking}\n\nOp de dag van aankomst kun je vanaf 14.00 uur inchecken. Op de dag van vertrek check je uiterlijk om 10.00 uur uit. We hebben ruimte voor maximaal vier personen. Binnen roken en feesten zijn niet toegestaan. Alleen kleine huisdieren zijn welkom na voorafgaand overleg en akkoord van de eigenaar.\n\n' + hostNote + '\n\n' + guideUrl + '\n\nHeb je nog een vraag over je reis? Antwoord gerust op deze mail.',
welcome,
'We hopen dat je genoten hebt van je verblijf. Op {vertrek} vragen we je om uiterlijk om 10.00 uur uit te checken.\n\n{uitchecken}\n\nLaat gerust een berichtje achter in ons gastenboek. Bedankt voor jullie verblijf en een goede terugreis!',
'Bedankt dat je voor Casa Maëlys del Sol koos. We hopen dat je goed bent thuisgekomen.\n\nHoe was je vakantie? Antwoord gerust met je favoriete moment of een tip voor ons. We lezen je bericht graag.',
'Er is een nieuwe aanvraag van {naam} voor {gasten}.\n\nAankomst: {aankomst}\nVertrek: {vertrek}\nE-mail: {email}\nTelefoon: {telefoon}\n\nBekijk de aanvraag en het bericht in het dashboard: {dashboard}\nDe datums zijn nog vrij.',
'Bedankt voor je interesse. Helaas kunnen we je aanvraag voor {aankomst} tot {vertrek} niet bevestigen. Laat gerust weten of we andere datums voor je mogen nakijken.',
'We bevestigen de annulering van je verblijf van {aankomst} tot {vertrek}. Heb je een vraag over de verdere afhandeling? Antwoord gerust op deze mail.',
'{antwoord}'
]
export const initial={live:false,details:{betaling:'',adres:address,parking:'Ondergrondse privéparking, plaats 75.',sleutels:'',wifi:'',uitchecken:checkout},templates:subjects.map((subject,i)=>({subject,body:i===8?bodies[i]:'Dag {naam},\n\n'+bodies[i]+(i<=5?'\n\nDe eindschoonmaak van {schoonmaak} betaal je apart ter plaatse aan de sleutelbeheerder (keyholder).':'')+'\n\nZonnige groeten,\nCasa Maëlys del Sol',active:true,days:[0,0,0,30,7,1,1,1,0,0,0,0][i]}))}
export const sample={name:'Lotte',n:'2',start:'2027-07-12',end:'2027-07-26',antwoord:"Hier komt je persoonlijke antwoord.",total:1650,paid:0,deposit:300,email:'voorbeeld@example.org'}
export const tokens=['boekingsstatus','beslissing','directbetaling','telefoon','schoonmaak','borgstatus','betaaltermijn','overschrijving','antwoord','naam','gasten','aankomst','vertrek','email','totaal','waarborg','voorschot','betaald','saldo','dashboard',...Object.keys(initial.details)]
export const bookingRef=id=>'CMS-'+id.replaceAll('-','').slice(0,12).toUpperCase()
export function renderMail(config,i,r,today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})){
 const format=x=>x==null?'':new Intl.NumberFormat('nl-BE',{style:'currency',currency:'EUR'}).format(x)
 const date=x=>x.split('-').reverse().join('/')
 const deadline=new Date(Date.parse(r.start)-86400000*config.templates[3].days).toISOString().slice(0,10)
 const openBond=r.deposit>0&&!['paid','returned'].includes(r.bondState)
 const outstanding=r.total>(r.paid||0)
 const borgstatus=r.deposit===0?'Voor dit verblijf hoef je geen waarborg te betalen.':r.deposit==null?'':openBond?'Wil je de waarborg van '+format(r.deposit)+(outstanding&&deadline<=today?' samen met de huur':'')+' bij ontvangst van deze mail overschrijven? Zodra we de waarborg ontvangen, bevestigen we je verblijf definitief. De waarborg staat los van de huur. Na je verblijf krijg je die terug als bij de controle alles in orde is.':r.bondState==='returned'?'We hebben je waarborg van '+format(r.deposit)+' terugbetaald.':'Bedankt! We hebben je waarborg van '+format(r.deposit)+' ontvangen.'
 const betaaltermijn=r.total===0?'Voor dit verblijf rekenen we geen huur.':outstanding?(deadline<=today?(openBond?'De huur zit mee in het bedrag van deze overschrijving.':'Wil je het openstaande huurbedrag bij ontvangst van deze mail overschrijven?'):'Je hebt tot en met '+date(deadline)+' om de resterende huur over te schrijven.'): 'De huur is volledig betaald.'
 const overschrijving=outstanding||openBond?(config.details.betaling?.trim()?'Zo maak je het bedrag over\n'+config.details.betaling.trim().replace('Vermeld bij je overschrijving het boekingsnummer uit het onderwerp van deze mail.',r.id?'Mededeling: '+bookingRef(r.id):'Vermeld je boekingsnummer als mededeling.'):''):(r.total===0&&r.deposit===0?'We kijken uit naar je komst!':'Bedankt voor je betaling!')
 const dueRent=outstanding&&deadline<=today?Math.round((r.total-(r.paid||0))*100):0
 const dueBond=openBond?Math.round(r.deposit*100):0
 const directbetaling=dueBond||dueRent?'Bedrag voor deze overschrijving: '+format((dueBond+dueRent)/100)+(dueBond&&dueRent?' (waarborg en resterende huur)':dueBond?' (waarborg)':' (resterende huur)'):'Je hoeft nu niets meer over te schrijven.'
 const values={...config.details,...(i===5?{}:{wifi:"",sleutels:""}),boekingsstatus:openBond?'Bevestiging van je reservatie bij Casa Maëlys del Sol':'Je verblijf bij Casa Maëlys del Sol is definitief bevestigd',beslissing:openBond?'is goedgekeurd. We houden deze dagen graag voor je vrij.':'is definitief bevestigd. We kijken ernaar uit je te verwelkomen in Villamartín!',directbetaling,telefoon:r.phone||"Niet opgegeven",schoonmaak:format(r.clean??90),borgstatus,betaaltermijn,overschrijving,antwoord:r.antwoord,naam:r.name,gasten:r.n+(r.n==='1'?' gast':' gasten'),aankomst:date(r.start),vertrek:date(r.end),email:r.email,totaal:format(r.total),waarborg:format(r.deposit),voorschot:format(r.deposit),betaald:format(r.paid||0),saldo:format(r.total==null?null:r.total-(r.paid||0)),dashboard:home+'/beheer'}
 const missing=new Set()
 const replace=s=>s.replace(/\{([^{}]*)\}/g,(m,k)=>{if(!tokens.includes(k)||!values[k]?.trim()){missing.add(k);return m}return String(values[k])})
 const pending=r.agreement&&!r.signedAt
 if(pending){
 values.boekingsstatus='Je reservatie en huurovereenkomst bij Casa Maëlys del Sol'
 values.beslissing='is goedgekeurd. We houden de data voor je vrij.'
 values.borgstatus=values.borgstatus.replace('Zodra we de waarborg ontvangen, bevestigen we je verblijf definitief. ','')
 }
 if(r.agreement&&r.signedAt&&openBond)values.boekingsstatus='Je contract is ondertekend · Casa Maëlys del Sol'
 const t=config.templates[i],subject=replace(t.subject).replace(/[\r\n]/g,' '),body=replace(t.body)
 const note=i===2&&r.agreement?(pending?'Vul je huurovereenkomst in en teken via de persoonlijke link. De reservatie is definitief zodra we het ondertekende contract'+(r.deposit?' en de waarborg':'')+' hebben ontvangen. Deel de link niet.':'Bedankt voor het ondertekenen! Je ondertekende huurcontract zit als PDF in de bijlage. Bewaar deze mail goed. Je vindt hem later terug met het boekingsnummer in het onderwerp.'):''
 const message=note?body.replace(/^(.*?\n\n|$)/s,part=>part+note+'\n\n'):body
 return {kind:i,subject:r.id?subject+' · '+bookingRef(r.id):subject,body:message,missing:[...missing]}
}
export function htmlMail(m){
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const row=(body,style='',bg='#ffffff')=>'<tr><td bgcolor="'+bg+'" style="background:'+bg+';'+style+'">'+body+'</td></tr>'
 const table=(content,style='')=>'<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;table-layout:fixed;width:100%;'+style+'">'+content+'</table>'
 const link=(url,title)=>'<a style="color:#165650;text-decoration:underline;font-weight:bold" href="'+esc(url)+'">'+title+'</a>'
 const secret=m.kind===12
 const banner=[0,2,4,7].includes(m.kind)
 const intro=secret?'Stel veilig een nieuw wachtwoord in.':m.body.replace(/^Dag [^\n]*\n+/,'').replace(/\s+/g,' ').slice(0,105)
 const paragraphs=m.body.trim().split(/\r?\n\s*\r?\n/).map((part,i)=>{
 let line=esc(part).replace(/\r?\n/g,'<br>').replace(/\b\d{2}\/\d{2}\/\d{4}\b/g,d=>'<strong style="color:#15494a">'+d+'</strong>')
 if(part===guideUrl)line=link(guideUrl,'Open de gastengids met routes en afvinklijsten')
 if(m.kind===5&&part.includes('\n'))line=line.replace(/^([^<]+)<br>/,'<strong style="color:#15494a;font-size:18px">$1</strong><br>')
 if(m.contractLink&&part===m.contractLink)line='<a style="display:inline-block;background:#15494a;color:#fff;padding:14px 18px;font-weight:bold;border-radius:8px" href="'+esc(m.contractLink)+'">Contract invullen en ondertekenen</a>'
 if(m.kind===8)line=line.replace(home+'/beheer',link(home+'/beheer','Open het dashboard'))
 if(part.startsWith('Zo maak je het bedrag over'))line='<strong>Zo maak je het bedrag over</strong>'+line.slice('Zo maak je het bedrag over'.length)
 if(part.startsWith('Bedrag voor deze overschrijving:'))line='<strong style="display:block;padding:14px;background:#e8f4ef;color:#153f42;font-size:17px">'+line+'</strong>'
 if(secret&&part.startsWith(home+'/beheer#reset='))line='<a style="background-color:#15494a;color:#fff;display:inline-block;padding:13px 20px;font:bold 16px Arial;border-radius:8px" href="'+esc(part)+'">Wachtwoord instellen</a>'
 const total=/^(Huur|Totaal|Voorschot:|Aankomst:|Adres:)/.test(part)
 return '<p style="font:16px/25px Arial,sans-serif;color:#233f40;margin:0 0 16px;word-break:normal;overflow-wrap:anywhere;'+(total?'background:#faf4e9;padding:14px;border-left:3px solid #d59b48;':'')+'">'+line+'</p>'
 }).join('')
 const top='<tr><td width="82" style="width:82px"><img width="78" height="68" src="'+home+'/beelden/casa-mail-v2.png" alt="Casa Maëlys" style="display:block;width:78px;height:68px;border:0;background:#fff"></td><td align="right" style="color:#94502d;font:11px/18px Arial,sans-serif;letter-spacing:1.6px">VILLAMARTÍN<br>COSTA BLANCA</td></tr>'
 const card=row(table(top),'padding:14px 6%;border-top:4px solid #dfaa57;border-bottom:1px solid #f0dfc7')+
 row('<h1 style="font:normal 27px/33px Georgia,serif;color:#153f42;margin:0 0 18px;overflow-wrap:anywhere">'+esc(m.subject)+'</h1>'+paragraphs,'padding:22px 6% 6px;word-wrap:break-word')+
 (banner?row('<img src="'+home+'/beelden/terras-mail-v2.jpg" width="600" alt="Het zonneterras van Casa Maëlys" style="border:0;display:block;width:100%;height:auto;max-width:600px">','line-height:0;font-size:0'):'')+
 row('<a href="'+home+'" style="color:#ffe5af;text-decoration:none;font:20px/28px Georgia,serif">Casa Maëlys del Sol</a><br><a style="color:#ffffff;font:14px/26px Arial,sans-serif" href="mailto:'+ownerInbox+'">'+ownerInbox+'</a>','padding:18px 10px;text-align:center','#153f42')
 return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(m.subject)+'</title></head><body style="margin:0;padding:0;background:#f8f3e9;-webkit-text-size-adjust:100%"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">'+esc(intro)+'</div>'+table(row('<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->'+table(card,'max-width:600px;margin:0 auto;text-align:left;')+'<!--[if mso]></td></tr></table><![endif]-->','padding:8px;text-align:center','#f8f3e9'))+'</body></html>'
}
