import {pages,langs} from './locale.js'
const copy=[
[
['Vakantieappartement in Villamartín, Costa Blanca','Verblijf met vier in Orihuela Costa, Spanje. Drie terrassen, drie zwembaden en Villamartín Plaza op wandelafstand. Bekijk foto’s, prijzen en vrije data.'],
['Appartement met 3 terrassen in Orihuela Costa','Ontdek het gelijkvloerse hoekappartement in Villamartín met twee slaapkamers, twee badkamers, airco, eigen parking en toegang tot drie zwembaden.'],
['Foto’s van het appartement in Villamartín','Bekijk de woonkamer, slaapkamers, terrassen en omgeving van Casa Maëlys del Sol aan de zuidelijke Costa Blanca.'],
['Villamartín en omgeving · Golf, stranden en markten','Plan een dag in Orihuela Costa. Ontdek Villamartín Golf op 500 m, La Zenia, Cabo Roig, Torrevieja en de weekmarkten in de provincie Alicante.'],
['Huurprijzen en overwinteren in Villamartín','Vergelijk weekprijzen per seizoen voor een langer verblijf aan de Costa Blanca. Bereken de huur en bekijk waarborg, schoonmaak en inbegrepen verbruik.'],
['Contact voor je verblijf in Villamartín','Stel je vraag over Casa Maëlys del Sol in Valentino Golf I, Orihuela Costa. Neem rechtstreeks contact op via WhatsApp, telefoon of e-mail.'],
['Beschikbaarheid vakantieappartement Villamartín','Kies je reisdata, bekijk de geschatte huurprijs voor maximaal vier gasten en vraag rechtstreeks een verblijf aan in Orihuela Costa.'],
['Privacybeleid','Hoe wij je aanvraag, contactgegevens en huurcontract verwerken.'],['Gastengids','Praktische informatie voor je aankomst, verblijf en vertrek.']
],[
['Holiday apartment in Villamartín, Costa Blanca','Stay in Orihuela Costa, Spain, with three terraces, three pools and room for four near Villamartín Plaza. See photos, rates and available dates.'],
['Apartment with three terraces in Orihuela Costa','Explore our ground-floor apartment in Villamartín with two bedrooms, two bathrooms, air conditioning, private parking and three shared pools.'],
['Villamartín apartment photos','See the bedrooms, living area, sunny terraces and surroundings of Casa Maëlys del Sol on the southern Costa Blanca.'],
['Villamartín golf, beaches and markets','Explore Orihuela Costa from Villamartín Plaza to La Zenia, Cabo Roig and Torrevieja. Find golf just 500 m away and local markets in Alicante province.'],
['Villamartín rental rates and winter stays','Compare weekly rates for longer stays on the Costa Blanca. Estimate rent and check deposit, cleaning charges and included utilities.'],
['Contact us about a stay in Villamartín','Ask about Casa Maëlys del Sol at Valentino Golf I, Orihuela Costa. Contact the owners directly by WhatsApp, phone or email.'],
['Villamartín apartment availability','Select your dates, estimate rent for up to four guests and send a direct booking enquiry for your stay in Orihuela Costa.'],
['Privacy policy','How we process enquiries, contact details and rental agreements.'],['Guest guide','Practical information for arrival, your stay and departure.']
],[
['Location de vacances à Villamartín, Costa Blanca','Séjournez à quatre à Orihuela Costa en Espagne. Trois terrasses, trois piscines et Villamartín Plaza à pied. Photos, tarifs et disponibilités.'],
['Appartement avec trois terrasses à Orihuela Costa','Découvrez notre rez-de-chaussée à Villamartín avec deux chambres, deux salles de bains, climatisation, parking privé et trois piscines communes.'],
['Photos de l’appartement à Villamartín','Découvrez les chambres, le séjour, les terrasses et les environs de Casa Maëlys del Sol au sud de la Costa Blanca.'],
['Villamartín, plages, golf et marchés','Visitez Orihuela Costa, La Zenia, Cabo Roig et Torrevieja. Trouvez le golf à 500 m et les marchés de la province d’Alicante.'],
['Tarifs de location et séjours d’hiver à Villamartín','Comparez les tarifs à la semaine sur la Costa Blanca. Calculez le loyer et consultez la caution, le ménage et les charges incluses.'],
['Contact pour un séjour à Villamartín','Une question sur Casa Maëlys del Sol à Valentino Golf I, Orihuela Costa ? Contactez les propriétaires par WhatsApp, téléphone ou e-mail.'],
['Disponibilités de l’appartement à Villamartín','Choisissez vos dates, estimez votre loyer pour quatre personnes maximum et demandez directement votre séjour à Orihuela Costa.'],
['Confidentialité','Traitement de vos demandes, coordonnées et contrats de location.'],['Guide du séjour','Préparez votre arrivée, votre séjour et votre départ.']
],[
['Ferienwohnung in Villamartín an der Costa Blanca','Urlaub für vier in Orihuela Costa, Spanien. Drei Terrassen, drei Pools und die Villamartín Plaza in Gehweite. Fotos, Preise und freie Termine.'],
['Ferienwohnung mit drei Terrassen in Orihuela Costa','Erdgeschosswohnung in Villamartín mit zwei Schlafzimmern, zwei Bädern, Klimaanlage, privatem Stellplatz und drei Gemeinschaftspools.'],
['Fotos der Ferienwohnung in Villamartín','Entdecken Sie Wohnraum, Schlafzimmer, Terrassen und Umgebung der Casa Maëlys del Sol an der südlichen Costa Blanca.'],
['Villamartín entdecken · Golf, Strände und Märkte','Entdecken Sie Orihuela Costa, La Zenia, Cabo Roig und Torrevieja. Golf in 500 m Entfernung und Wochenmärkte in der Provinz Alicante.'],
['Mietpreise und Überwintern in Villamartín','Vergleichen Sie Wochenpreise für längere Aufenthalte an der Costa Blanca. Miete berechnen und Kaution, Endreinigung und Nebenkosten prüfen.'],
['Kontakt für Ihren Aufenthalt in Villamartín','Fragen zur Casa Maëlys del Sol in Valentino Golf I, Orihuela Costa? Kontaktieren Sie die Vermieter per WhatsApp, Telefon oder E-Mail.'],
['Verfügbarkeit der Ferienwohnung in Villamartín','Reisedaten auswählen, Mietpreis für bis zu vier Personen berechnen und direkt einen Aufenthalt in Orihuela Costa anfragen.'],
['Datenschutz','So verarbeiten wir Anfragen, Kontaktdaten und Mietverträge.'],['Gästehandbuch','Hinweise für Anreise, Aufenthalt und Abreise.']
]]
export const meta=(l,p)=>{const [title,desc]=copy[langs.indexOf(l)][pages.indexOf(p)];return [title+' | Casa Maëlys del Sol',desc]}
