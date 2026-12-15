const cents=n=>Math.round(Number(n||0)*100)
export function paymentGroup(r){
 if(r.total==null)return 'Onbekend'
 if(cents(r.paid)>=cents(r.total))return 'Betaald'
 return cents(r.paid)>0?'Deels betaald':'Onbetaald'
}
export function income(rows,year='',month=''){
 const stays=rows.filter(r=>!r.block&&r.status==='Vast'&&(!year||r.start.slice(0,4)===year)&&(!month||r.start.slice(5,7)===month))
 const sum=fn=>stays.reduce((s,r)=>s+fn(r),0)/100
 const booked=sum(r=>cents(r.total)),paid=sum(r=>cents(r.paid))
 const open=sum(r=>r.total==null?0:Math.max(0,cents(r.total)-cents(r.paid)))
 const held=sum(r=>r.bondState==='paid'?cents(r.deposit):0)
 const pending=sum(r=>!['paid','returned'].includes(r.bondState)?cents(r.deposit):0)
 const nights=stays.reduce((s,r)=>s+(Date.parse(r.end)-Date.parse(r.start))/86400000,0)
 const count=k=>stays.filter(r=>paymentGroup(r)===k).length
 return {stays,booked,paid,open,held,pending,nights,count}
}
