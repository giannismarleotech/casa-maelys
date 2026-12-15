const $=s=>document.querySelector(s),form=$('form'),notice=$('#notice'),token=location.hash.slice(1)
history.replaceState(null,'','/contract')
const request=(action,guest)=>fetch('/api?contract',{method:'POST',headers:{'Content-Type':'application/json','X-Sign':action==='sign'?'1':'0'},body:JSON.stringify({token,action,guest}),signal:AbortSignal.timeout(25000)})
const money=n=>n.toLocaleString('nl-BE',{style:'currency',currency:'EUR'}),date=d=>d.split('-').reverse().join('/')
const canvas=$('canvas'),pen=canvas.getContext('2d')
let ink=[],pointer=null,count=0,doc
function draw(e){
 if(pointer!==e.pointerId||count>=3000)return
 const b=canvas.getBoundingClientRect(),clip=x=>Math.round(Math.min(1,Math.max(0,x))*10000)/10000
 const x=clip((e.clientX-b.left)/b.width),y=clip((e.clientY-b.top)/b.height)
 ink.at(-1).push([x,y]);count++
 pen.lineTo(x*1200,y*480);pen.stroke()
}
canvas.onpointerdown=e=>{
 if(pointer!=null||ink.length>=60||count>=3000)return
 pointer=e.pointerId;canvas.setPointerCapture(pointer);ink.push([])
 pen.beginPath();pen.lineCap='round';pen.lineJoin='round';pen.strokeStyle='#153f42';pen.lineWidth=5;draw(e)
}
canvas.onpointermove=draw
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{pointer=null}
$('#clear').onclick=()=>{pen.clearRect(0,0,1200,480);count=0;ink=[]}
const invalid='Deze link is verlopen, vervangen of al gebruikt. Vraag de verhuurder zo nodig om een nieuwe link.'
const words=[["Bedankt voor je handtekening", "Thank you for signing", "Merci pour votre signature", "Danke für Ihre Unterschrift"], ["Download je ondertekende PDF", "Download your signed PDF", "Télécharger le PDF signé", "Signiertes PDF herunterladen"], ["Bewaar je kopie nu. Deze link werkt maar één keer. Sluit het venster als je klaar bent.", "Save your copy now. The signing link is single-use. Close the window when done.", "Enregistrez votre copie maintenant. Ce lien est à usage unique. Fermez ensuite la fenêtre.", "Kopie jetzt speichern. Der Link ist nur einmal gültig. Fenster danach schließen."], ["Jouw huurovereenkomst", "Your rental agreement", "Votre contrat de location", "Ihr Mietvertrag"], ["Controleer je data en prijzen. Klopt er iets niet? Neem dan vóór het tekenen contact op met de verhuurder.", "Check dates and prices. Contact the owner if anything is unclear before signing the Dutch agreement.", "Vérifiez les dates et les prix. En cas de doute, contactez le propriétaire avant de signer le contrat en néerlandais.", "Prüfen Sie Daten und Preise. Fragen Sie bei Unklarheiten vor der Unterzeichnung des niederländischen Vertrags beim Vermieter nach."], ["Lees de volledige PDF", "Read the full PDF in Dutch", "Lire le PDF complet en néerlandais", "Vollständiges PDF auf Niederländisch lesen"], ["1. Jouw gegevens", "1. Your details", "1. Vos coordonnées", "1. Ihre Angaben"], ["Volledige naam", "Full name", "Nom complet", "Vollständiger Name"], ["Straat, huisnummer, postcode, plaats en land", "Street, number, postcode, town and country", "Rue, numéro, code postal, ville et pays", "Straße, Hausnummer, PLZ, Ort und Land"], ["Telefoonnummer", "Phone number", "Téléphone", "Telefon"], ["Identiteitskaart- of paspoortnummer", "ID card or passport number", "Numéro de carte d’identité ou de passeport", "Ausweis- oder Passnummer"], ["Dit nummer staat op de ondertekende PDF die je ook per e-mail ontvangt.", "Your number appears in the signed PDF that you also receive by email.", "Ce numéro figure sur le PDF signé que vous recevez aussi par e-mail.", "Diese Nummer steht im unterschriebenen PDF, das Sie auch per E-Mail erhalten."], ["Privacy", "Privacy", "Confidentialité", "Datenschutz"], ["2. Voorwaarden", "2. Terms · translation for reference", "2. Conditions · traduction indicative", "2. Bedingungen · Übersetzung zur Orientierung"], ["3. Ondertekenen", "3. Sign", "3. Signature", "3. Unterschrift"], ["Plaats van ondertekening", "Place of signing", "Lieu de signature", "Ort der Unterzeichnung"], ["Teken hieronder met je vinger of muis.", "Sign below using your finger or mouse.", "Signez ci-dessous avec le doigt ou la souris.", "Unten mit Finger oder Maus unterschreiben."], ["Opnieuw tekenen", "Clear signature", "Effacer la signature", "Unterschrift löschen"], ["Ik heb de huurovereenkomst en de voorwaarden gelezen. Ik bevestig dat mijn gegevens juist zijn en onderteken de overeenkomst elektronisch.", "I have read the Dutch rental agreement and conditions, confirm my details are correct and sign electronically.", "J’ai lu le contrat de location néerlandais et les conditions. Je confirme l’exactitude des données et signe électroniquement.", "Ich habe den niederländischen Mietvertrag und die Bedingungen gelesen, bestätige meine Angaben und unterschreibe elektronisch."], ["Overeenkomst ondertekenen", "Sign agreement", "Signer le contrat", "Vertrag unterschreiben"], ["Je contract wordt geladen…", "Loading agreement…", "Chargement du contrat…", "Vertrag wird geladen…"], ["Hulp nodig? Contacteer ons", "Need help? Contact us", "Besoin d’aide ? Contactez-nous", "Fragen? Kontaktieren Sie uns"], ["Deze link is verlopen, vervangen of al gebruikt. Vraag de verhuurder zo nodig om een nieuwe link.", "Link expired, replaced or already used. Ask the owner for a new link.", "Lien expiré, remplacé ou déjà utilisé. Demandez un nouveau lien au propriétaire.", "Link abgelaufen, ersetzt oder bereits verwendet. Bitten Sie den Vermieter um einen neuen Link."], ["Plaats eerst je handtekening in het vak.", "Please sign in the box first.", "Signez d’abord dans le cadre.", "Bitte zuerst im Feld unterschreiben."], ["Je overeenkomst wordt opgeslagen…", "Saving agreement…", "Enregistrement…", "Vertrag wird gespeichert…"], ["Controleer je volledige naam, adres, telefoonnummer, documentnummer en handtekening. Gebruik Latijnse letters.", "Check your name, address, phone, ID and signature. Use Latin letters.", "Vérifiez nom, adresse, téléphone, document et signature. Utilisez des caractères latins.", "Name, Adresse, Telefon, Ausweisnummer und Unterschrift prüfen. Lateinische Buchstaben verwenden."], ["Opslaan is mislukt. Probeer opnieuw.", "Could not save. Try again.", "Échec de l’enregistrement. Réessayez.", "Speichern fehlgeschlagen. Erneut versuchen."], ["Je overeenkomst is opgeslagen. Zodra ook de waarborg ontvangen is, krijg je de definitieve bevestiging.", "Agreement saved. Final confirmation follows once the deposit is received.", "Contrat enregistré. Confirmation définitive après réception de la caution.", "Vertrag gespeichert. Die endgültige Bestätigung erfolgt nach Eingang der Kaution."], ["Je overeenkomst is opgeslagen. De waarborg is vrijgesteld.", "Agreement saved. No deposit required.", "Contrat enregistré. Aucune caution requise.", "Vertrag gespeichert. Keine Kaution erforderlich."], ["Geen verbinding. Controleer bij de verhuurder of je contract is ontvangen.", "Connection lost. Check receipt with the owner.", "Connexion perdue. Vérifiez la réception auprès du propriétaire.", "Verbindung verloren. Eingang beim Vermieter prüfen."], ["Huur", "Rent", "Loyer", "Miete"], ["Voorschot / waarborg", "Security deposit", "Caution", "Kaution"], ["Eindschoonmaak ter plaatse", "Cleaning payable on site", "Ménage sur place", "Endreinigung vor Ort"], ["gast(en)", "guest(s)", "personne(s)", "Gast/Gäste"], ["Handtekening", "Signature", "Signature", "Unterschrift"], ["Tijdelijk vakantieverblijf, geen permanente bewoning of hoofdverblijfplaats.", "Temporary holiday rental only. No permanent residence or primary domicile.", "Location saisonnière de loisirs uniquement, sans résidence permanente ni principale.", "Befristete Ferienvermietung, kein Dauerwohnsitz oder Hauptwohnsitz."], ["Waarborg", "Booking is final after completion, signature and receipt of the deposit. The deposit is separate from rent and refunded within 14 days of departure after satisfactory inspection.", "Réservation définitive après contrat rempli et signé et réception de la caution. La caution est distincte du loyer et restituée dans les 14 jours après le départ si le contrôle est satisfaisant.", "Verbindlich nach Ausfüllen, Unterschrift und Eingang der Kaution. Keine Anrechnung auf die Miete. Rückzahlung bei einwandfreiem Zustand binnen 14 Tagen nach Abreise."], ["Annulering", "Cancellation more than 60 days before arrival returns 100% of the deposit, 30–60 days 50%, fewer than 30 days 0%.", "Annulation à plus de 60 jours de l’arrivée, restitution de 100 % de la caution. De 30 à 60 jours, 50 %. Moins de 30 jours, 0 %.", "Bei Stornierung mehr als 60 Tage vor Anreise 100 % der Kaution zurück, bei 30–60 Tagen 50 %, unter 30 Tagen 0 %."], ["Geen waarborg", "Booking is final on completion and signing. No deposit. Contact the owner to cancel.", "Réservation définitive après contrat rempli et signé. Sans caution. Contactez le propriétaire pour annuler.", "Verbindlich nach Ausfüllen und Unterzeichnen. Keine Kaution. Für Stornierungen den Vermieter kontaktieren."], ["Regels", "Four guests maximum. No smoking indoors, parties or events. Small pets only by prior agreement. Respect neighbours and community rules.", "Quatre personnes maximum. Pas de tabac à l’intérieur, fêtes ou événements. Petits animaux avec accord préalable. Respectez le voisinage et le règlement.", "Maximal vier Gäste. Rauchen innen, Partys und Veranstaltungen verboten. Kleine Haustiere nur nach Absprache. Nachbarn und Hausordnung respektieren."], ["Energie", "Included per week and extra rate per kWh, based on arrival and departure readings", "Forfait hebdomadaire et supplément par kWh selon les relevés à l’arrivée et au départ", "Wochenfreimenge und Mehrpreis pro kWh laut Zählerstand bei An- und Abreise"], ["Recht", "The owner is not responsible for loss, theft, accidents or damage during the stay. Spanish law applies.", "Le propriétaire décline toute responsabilité pour pertes, vols, accidents ou dégâts durant le séjour. Droit espagnol applicable.", "Der Vermieter haftet nicht für Verlust, Diebstahl, Unfälle oder Schäden während des Aufenthalts. Spanisches Recht gilt."]]
const picker=$('#languages')
let language=0
const tr=s=>words.find(a=>a[0]===s)?.[language]||s
function showTerms(){
 if(!doc)return
 $('#summary').textContent=[doc.ref+' · '+doc.email,date(doc.start)+' – '+date(doc.end)+' · '+doc.n+' '+tr('gast(en)'),tr('Huur')+' '+money(doc.total)+' · '+tr('Voorschot / waarborg')+' '+money(doc.deposit),tr('Eindschoonmaak ter plaatse')+' '+money(doc.clean)].join('\n')
 $('#terms').textContent=language?[tr(words[35][0]),...(doc.deposit?[tr('Waarborg'),tr('Annulering')]:[tr('Geen waarborg')]),tr('Regels'),tr('Energie')+' · '+(doc.kwh??120)+' kWh / '+money(doc.extra??0.5),tr('Recht')].join('\n\n'):doc.terms.map(([h,s])=>h+'\n'+s).join('\n\n')
}
const nodes=[],walker=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT)
while(walker.nextNode()){const n=walker.currentNode;if(words.some(a=>a[0]===n.data.trim())&&n.parentElement!==notice)nodes.push([n,n.data])}
picker.onchange=()=>{
 language=picker.selectedIndex
 document.documentElement.lang=picker.value
 for(const [n,s] of nodes)n.data=s.replace(s.trim(),tr(s.trim()))
 for(const item of [notice,$('#result')]){const row=words.find(a=>a.includes(item.textContent));if(row)item.textContent=row[language]}
 canvas.setAttribute('aria-label',tr('Handtekening'))
 $('small a').href=['/privacy','/en/privacy','/fr/confidentialite','/de/datenschutz'][language]
 document.title=tr('Jouw huurovereenkomst')+' · Casa Maëlys del Sol'
 showTerms()
}
const preferred=navigator.language.slice(0,2)
if(['en','fr','de'].includes(preferred)){picker.value=preferred;picker.onchange()}
async function init(){
 const r=await request('read')
 if(!r.ok)throw Error()
 doc=await r.json()
 const preview=await request('preview')
 if(!preview.ok)throw Error()
 $('#preview').href=URL.createObjectURL(await preview.blob())
 showTerms()
 form.elements.namedItem('name').value=doc.name
 form.elements.namedItem('phone').value=doc.phone||''
 notice.textContent='';form.hidden=false
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(count<6){notice.textContent=tr('Plaats eerst je handtekening in het vak.');return}
 const btn=$('button[type=submit]')
 btn.disabled=true;notice.textContent=tr('Je overeenkomst wordt opgeslagen…')
 try{
 const r=await request('sign',{...Object.fromEntries(new FormData(form)),ink,accept:form.elements.accept.checked})
 if(!r.ok){notice.textContent=r.status===422?tr('Controleer je volledige naam, adres, telefoonnummer, documentnummer en handtekening. Gebruik Latijnse letters.'):r.status===409||r.status===410?tr(invalid):tr('Opslaan is mislukt. Probeer opnieuw.');return}
 const link=$('#copy')
 link.href=URL.createObjectURL(await r.blob());link.download='Contract-'+doc.ref+'.pdf'
 $('#result').textContent=doc.deposit?tr('Je overeenkomst is opgeslagen. Zodra ook de waarborg ontvangen is, krijg je de definitieve bevestiging.'):tr('Je overeenkomst is opgeslagen. De waarborg is vrijgesteld.')
 form.reset();form.hidden=true;$('#done').hidden=false;notice.textContent='';window.scrollTo(0,0)
 }catch{notice.textContent=tr('Geen verbinding. Controleer bij de verhuurder of je contract is ontvangen.')}finally{btn.disabled=false}
}
init().catch(()=>{notice.textContent=tr(invalid)})
