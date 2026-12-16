import mark from './contract-mark.js'
const teal='0.075 0.247 0.25', gold='0.64 0.39 0.12',ink='0.14 0.22 0.23',muted='0.28 0.37 0.37'
const ascii=s=>String(s).normalize('NFC').replaceAll('€','\x80').replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[^\x20-\xff]/g,'?').replace(/[()\\]/g,'\\$&')
const euro=n=>new Intl.NumberFormat('nl-BE',{style:'currency',currency:'EUR'}).format(n)
const date=d=>d.split('-').reverse().join('/')
export function clauses(t){
 const b=t.deposit>0
 return [
 ['01   Tijdelijk verblijf','Het appartement wordt tijdelijk verhuurd voor recreatieve doeleinden (seizoensverhuur). Het verblijf geeft geen recht op permanente bewoning of een hoofdverblijfplaats.'],
 ['02   Reservatie en betaling', b?'De reservatie is definitief zodra de huurder dit contract volledig heeft ingevuld en ondertekend en de verhuurder de waarborg heeft ontvangen. Het voorschot is de waarborg en komt niet in mindering op de huur. Na controle wordt ze binnen 14 dagen na vertrek teruggestort als alles in orde is.':'Er is geen waarborg verschuldigd. De reservatie is definitief zodra de huurder deze overeenkomst volledig heeft ingevuld en ondertekend.'],
 ['03   Annulering', b?'Bij annulering meer dan 60 dagen voor aankomst wordt de volledige waarborg terugbetaald. Van 30 tot en met 60 dagen voor aankomst wordt 50% terugbetaald. Minder dan 30 dagen voor aankomst wordt de waarborg niet terugbetaald.':'Neem bij annulering contact op met de verhuurder. Er is geen waarborg om terug te betalen.'],
 ['04   Huisregels','Maximaal vier personen. Binnen roken, feesten en evenementen zijn verboden. Alleen kleine huisdieren zijn welkom na voorafgaand overleg en akkoord van de eigenaar. Respecteer de buren en de regels van de residentie.'],
 ['05   Elektriciteit','Per week is '+t.kwh+' kWh inbegrepen. Extra verbruik kost '+euro(t.extra)+' per kWh, op basis van de meterstanden bij aankomst en vertrek.'],
 ['06   Aansprakelijkheid en recht','De verhuurder is niet verantwoordelijk voor verlies, diefstal, ongevallen of schade tijdens het verblijf. Op deze overeenkomst is Spaans recht van toepassing.']
 ]
}
export function contractPDF(t,g){
 let p='',pages=[]
 const txt=(x,y,s,size=11,f=1,color=ink)=>{const width=Array.from(String(s)).reduce((a,c)=>a+('WM@%'.includes(c)?1.02:'ijl .,:;!'.includes(c)?.29:/[a-z0-9]/.test(c)&&c!=='m'&&c!=='w'?.56:.84),0)*size
 const scale=f===1?Math.min(100,Math.floor(100*(x===302?248:x===56?240:551-x)/Math.max(width,1))):100
 p+='BT '+scale+' Tz /F'+f+' '+size+' Tf '+color+' rg '+x+' '+(842-y)+' Td ('+ascii(s)+') Tj ET\n'}
 const rect=(x,y,w,h,c)=>{p+=c+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f\n'}
 const lines=(x,y,s,n,size=11,dy=15)=>{
 let list=[]
 for(let word of s.split(/\s+/)){
 while(word.length>n){list.push(word.slice(0,n));word=word.slice(n)}
 if(!list.length||list.at(-1).length+word.length>=n)list.push(word)
 else list[list.length-1]+=' '+word
 }
 for(const l of list){txt(x,y,l,size);y+=dy}
 return y
 }
 function top(num,title){
 p='q 65 0 0 56.67 43 758 cm /Logo Do Q\n'
 txt(125,48,'CASA MAËLYS DEL SOL',12,2,teal);txt(125,67,'VILLAMARTÍN    /    COSTA BLANCA',9,1,gold)
 txt(409,48,t.ref,11,2,teal);txt(409,66,g?'ONDERTEKEND':'TER ONDERTEKENING',9,2,gold)
 rect(44,95,507,1,'0.85 0.7 0.44');txt(44,133,title,30,3,teal)
 rect(0,800,595,42,teal);txt(44,825,'Casa Maëlys del Sol    /    Overeenkomst seizoensverhuur',10,1,'1 1 1');txt(505,825,num+'  /  2',10,2,'1 1 1')
 }
 top(1,'Jouw verblijf in Villamartín')
 txt(44,159,'Valentino Golf I · Calle La Revoltosa, blok 4, nr. 75 · 03189 Orihuela Costa, Alicante',10)
 rect(44,182,507,72,'0.92 0.96 0.94')
 ;[['AANKOMST',date(t.start)+' · 14.00 u'],['VERTREK',date(t.end)+' · 10.00 u'],['GASTEN',t.n+'   /   '+t.nights+' nachten']].forEach(([a,b],i)=>{txt(58+i*172,207,a,9,2,teal);txt(58+i*172,233,b,12,2)})
 txt(44,292,'Verhuurder',21,3,teal);txt(302,292,'Huurder',21,3,teal)
 const owner=t.owner
 let y=315
 for(const val of [owner.name,owner.address,owner.phone,owner.email])y=lines(44,y,val,33,10.5,15)+6
 y=315
 for(const val of [g?.name||t.name,g?.address||'Adres in te vullen',g?.phone||t.phone||'Telefoon in te vullen',t.email,'ID / paspoort: '+(g?.identity||'in te vullen')])y=lines(302,y,val,34,10,11.3)+2
 if(y>511)throw Error('length')
 txt(44,512,'Financiële afspraken',22,3,teal)
 const data=[['Huurprijs',euro(t.total)],['Voorschot / waarborg',t.deposit?euro(t.deposit):'Vrijgesteld'],['Eindschoonmaak · ter plaatse aan de sleutelbeheerder',euro(t.clean)]]
 data.forEach(([a,b],i)=>{rect(44,527+i*34,507,33,'0.985 0.963 0.91');txt(56,548+i*34,a,11);txt(448,548+i*34,b,11,2,teal)})
 txt(44,657,'OVERSCHRIJVING',10,2,gold)
 txt(44,680,'IBAN  '+t.iban+'     /     Mededeling  '+t.ref,11,2,teal)
 if(t.deposit)txt(44,706,'De waarborg is verschuldigd bij ontvangst van de goedkeuring.',11)
 if(t.total)lines(44,728,'Betaal de huur uiterlijk op '+date(t.deadline)+' ('+t.days+' dagen voor aankomst). Bij een boeking binnen die termijn is de volledige huur bij goedkeuring verschuldigd.',82)
 pages.push(p)
 top(2,'Voorwaarden en ondertekening')
 y=163
 for(const [h,s] of clauses(t)){txt(44,y,h,12,2,teal);y=lines(44,y+17,s,86,10.5,15)+13}
 if(y>612)throw Error('layout')
 rect(44,610,507,145,'0.94 0.965 0.95')
 txt(56,631,'VERHUURDER',9,2,gold);txt(304,631,'HANDTEKENING HUURDER',9,2,gold)
 txt(56,652,owner.name,11,2);txt(56,672,'Goedgekeurd via het dashboard',10);txt(56,690,t.approved?.replace('(Madrid)','(lokale tijd)'),10)
 if(g){
 txt(56,717,'Ondertekend in '+g.place,10);txt(56,735,g.signed,10)
 p+='q 306 105 225 90 re W n '+teal+' RG 1.4 w 1 J 1 j\n'
 for(const stroke of g.ink){stroke.forEach(([x,y],i)=>{p+=(306+x*225).toFixed(2)+' '+(195-y*90).toFixed(2)+(i?' l ':' m ')});p+='S\n'}p+='Q\n'
 txt(44,772,'Documentcode · '+g.code,8,1,muted)
 txt(44,786,'De huurder heeft de overeenkomst gelezen en uitdrukkelijk aanvaard.',9,1,muted)
 }else{txt(304,683,'Vul je gegevens in en teken via',10);txt(304,698,'de persoonlijke link in je mail.',10)}
 pages.push(p)
 const stream=(s,attrs='')=>'<< '+attrs+' /Length '+s.length+' >>\nstream\n'+s+'\nendstream'
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 2 /Kids [7 0 R 9 0 R] >>',...['Helvetica','Helvetica-Bold','Times-Roman'].map(n=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+n+' /Encoding /WinAnsiEncoding >>'),stream(atob(mark),'/Type /XObject /Subtype /Image /Width 520 /Height 453 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode')]
 pages.forEach((s,i)=>objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /XObject << /Logo 6 0 R >> >> /Contents '+(8+2*i)+' 0 R >>',stream(s)))
 let pdf='%PDF-1.4\n',offsets=[]
 objs.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 const pos=pdf.length
 pdf+='xref\n0 11\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 11 /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF'
 return Uint8Array.from(pdf,c=>c.charCodeAt(0))
}
