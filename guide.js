export const hostNote='De sleutelbeheerder (keyholder) neemt 1 à 2 dagen voor aankomst contact met jullie op om af te spreken waar en wanneer jullie de sleutels krijgen en hoe de check-in verloopt.'
export const address='Casa Maëlys del Sol\nValentino Golf I\nCalle La Revoltosa, Blq. 4, nr. 75\n03189 Orihuela Costa (Alicante), Spanje'
export const taxi='Por favor, lléveme a Residencial Valentino Golf I, Calle La Revoltosa, bloque 4, apartamento 75, Villamartín, Orihuela Costa, 03189 Alicante. ¡Gracias!'
export const routesInfo=[
 ['Met de auto vanuit Gent','Gent, België','Reken op ongeveer 2.100 km en 20 tot 22 uur rijden, zonder pauzes. Via Frankrijk kun je langs Barcelona, Valencia en Alicante naar Orihuela Costa rijden. Volg bij La Zenia de richting Villamartín.'],
 ['Vanaf Alicante (ALC)','Aeropuerto Alicante-Elche Miguel Hernández','Ongeveer 55 km en 40 minuten rijden. Reken voor een taxi op € 70 tot € 90.'],
 ['Vanaf Murcia (RMU)','Aeropuerto Internacional Región de Murcia, Corvera','Ongeveer 60 km en 45 minuten rijden. Reken voor een taxi op € 80 tot € 100.']
]
export const arrival=['Controleer of alles schoon en in orde is.','Geef de meterstanden van water en elektriciteit door aan de sleutelbeheerder.','Meld schade of problemen zo snel mogelijk.','Controleer of jullie alle sleutels hebben ontvangen.']
export const stay=['Respecteer de rust van de buren.','Neem geen glas mee naar het zwembad.','Sluit ramen en deuren wanneer de airco aanstaat.','Laat geen etensresten buiten liggen.','Leg de tuinkussens binnen bij slecht weer en telkens als jullie weggaan.','Sluit rolluiken, schuiframen en deuren goed af bij vertrek en voor het slapengaan.']
export const leave=['Maak de koelkast leeg.','Gooi het afval weg en verwijder alle vuilniszakjes.','Leg gebruikte handdoeken en bedlinnen samen in de badkamer.','Schakel de airco in alle kamers uit.','Controleer of alle kranen dicht zijn en niet druppen.','Leg de tuinkussens binnen.','Sluit rolluiken, schuiframen en deuren goed af.','Laat het appartement netjes achter en meld schade of defecten.']
export const near='Wandel naar Villamartín Plaza voor tapas, live muziek en een terrasje. De stranden liggen op ongeveer 4 km. Met de auto zijn jullie in zo’n 10 minuten bij La Zenia Boulevard en in minder dan een halfuur in Torrevieja.'
export const shops='Voor boodschappen zijn er Mercadona Villamartín, Aldi Los Dolses, Lidl en Consum La Zenia.'
export const market='Woensdag in San Miguel de Salinas, donderdag in de buurt van Cabo Roig, vrijdag in Torrevieja, zaterdag in Playa Flamenca en zondag in El Raso. Kijk voor vertrek naar de lokale aankondigingen.'
export const book='Schrijf jullie mooiste vakantieverhaal of favoriete adresje in het gastenboek. Ook tips en verbeterpunten zijn van harte welkom. Bedankt dat jullie voor Casa Maëlys del Sol kozen!'
const list=a=>a.map(x=>'• '+x).join('\n')
export const checkout=list([...leave,'Leg de sleutels op tafel en trek de deur achter jullie dicht.'])
export const guideUrl='https://casamaelysdelsol.be/gastengids'
export const welcome=[
 'Welkom in Casa Maëlys del Sol ☀️\nWe wensen jullie een heerlijke vakantie in Villamartín! Bewaar deze mail voor onderweg.',
 guideUrl,
 'Aankomst op {aankomst} vanaf 14.00 uur\n{adres}\n{parking} Voor het uitladen van de bagage kunnen jullie kort voor het gebouw parkeren.',
 'Nog geen afspraak voor de sleuteloverdracht? Antwoord dan even op deze mail.',
 'Onderweg\n'+routesInfo.map(([title,,text])=>title+' · '+text).join('\n')+'\nDe reistijden en taxiprijzen zijn indicatief. Vraag de chauffeur vooraf naar de prijs.',
 'Voor de taxichauffeur\n'+taxi,
 'Bij aankomst\n'+list(arrival),
 'Tijdens jullie verblijf\n'+list(stay),
 'Op het domein\nGeniet van de drie zwembaden, het padelplein, de petanquebanen, de speeltuin en de tuinen.',
 'In de buurt\n'+near+' '+shops,
 'Weekmarkten\n'+market,
 'Vertrek op {vertrek} uiterlijk om 10.00 uur\n{uitchecken}',
 'Gastenboek\n'+book,
 'Hulp nodig?\nBel bij spoed 112, ook voor een ambulance. De nationale politie is bereikbaar op 091.'
].join('\n\n')
export const devices=[
 ['Airco','De bediening hangt bij de klok in de woonkamer. Druk op de blauwe knop om de airco aan of uit te zetten. Stel de temperatuur in met + en −. Met de ventilatorknop kies je de snelheid of de automatische stand. Sluit ramen en deuren om extra verbruik te vermijden.'],
 ['Televisie','Zet de tv aan, open de app TV VLAANDEREN en laat de app opstarten. Kies LIVE TV en selecteer een zender. Je vindt er Belgische en veel Nederlandse zenders.'],
 ['Microgolfoven','Draai aan het wieltje om de tijd in te stellen. De microgolfoven start automatisch.'],
 ['Oven','Druk op beide draaiknoppen zodat ze naar voren komen. Kies links de ovenfunctie en rechts de temperatuur. Zet na gebruik beide knoppen terug op het streepje bovenaan en druk ze weer in.'],
 ['Wasmachine','De wasmachine werkt zoals een gewone wasmachine.'],
 ['Berging en spelletjes','De producten en materialen in de kast in de berging mogen jullie gebruiken. Daar liggen ook petanqueballen en padelrackets. Leg alles na gebruik netjes terug. In de tv-kast vinden jullie gezelschapsspelletjes.']
]
