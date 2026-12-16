export const minimum=1
const day=86400000
export const validMinimum=n=>Number.isInteger(n)&&n>=1&&n<=365
export const minStay=cfg=>validMinimum(cfg?.minNights)?cfg.minNights:1
export function departure(s,n=1){return new Date(Date.parse(s)+n*day).toISOString().slice(0,10)}
export const duration=(s,e)=>(Date.parse(e)-Date.parse(s))/day
export const seasons=['Laagseizoen','Tussenseizoen','Hoogseizoen','Schoolvakanties']
export function quote(start,end,cfg,min=minStay(cfg),estimateOnly=false){
 const count=duration(start,end)
 if(!Number.isInteger(count)||count<min)return null
 const first=Date.parse(start)
 const firstYear=+start.slice(0,4),lastYear=new Date(Date.parse(end)-day).getUTCFullYear()
 if(!estimateOnly&&(firstYear<cfg.year||lastYear>cfg.year+1))return {count,total:null,lines:[]}
 const parts=[0,0,0,0]
 for(let j=0;j<count;j++){
 const m=new Date(first+j*day).getUTCMonth()
 parts[[0,0,0,1,1,2,3,3,2,1,0,0][m]]++
 }
 const lines=parts.map((n,i)=>({n,season:seasons[i],rate:cfg.rates[i]})).filter(x=>x.n)
 const total=Math.round(lines.reduce((acc,l)=>acc+l.n*Math.round(l.rate*100),0)/7)/100
 return {count,total,lines,reference:firstYear!==cfg.year||lastYear!==cfg.year}
}
export function halves(rows,d,start='',end=''){
 const occupied=rows.filter(r=>r.status!=='Nieuw')
 const am=occupied.find(r=>r.start<d&&r.end>=d)
 const pm=occupied.find(r=>r.start<=d&&r.end>d)
 const selectedAM=end&&d>start&&d<=end,selectedPM=start&&d>=start&&(end?d<end:d===start)
 const left=am?.status||(am?'busy':selectedAM?'selected':'free')
 const right=pm?.status||(pm?'busy':selectedPM?'selected':'free')
 const split=left!==right||!!(am&&pm&&am!==pm)
 return {left,right,split,label:am&&pm&&am!==pm?' · wisseldag, beide helften bezet':am&&!pm?' · vertrek in de ochtend, aankomst mogelijk vanaf 14 uur':pm&&!am?' · vertrek mogelijk tot 10 uur, daarna bezet':''}
}
export const bondFor=(count,settings={})=>count>28?(settings.longBond??500):(settings.bond??300)
export const standardRates={year:2026,rates:[450,525,700,825],bond:300,longBond:500,clean:90}
export function estimate(start,end,settings=standardRates){
 const count=duration(start,end)
 if(!Number.isInteger(count)||count<=0||count>3660)return null
 const q=quote(start,end,settings,1,true)
 return {...q,deposit:bondFor(count,settings)}
}

