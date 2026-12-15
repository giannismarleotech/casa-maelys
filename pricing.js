export const minimum=11
const day=86400000
export function departure(s){return new Date(Date.parse(s)+minimum*day).toISOString().slice(0,10)}
export const duration=(s,e)=>(Date.parse(e)-Date.parse(s))/day
export const seasons=['Laagseizoen','Tussenseizoen','Hoogseizoen','Schoolvakanties']
export function quote(start,end,cfg){
 const count=duration(start,end)
 if(!Number.isInteger(count)||count<minimum)return null
 const first=Date.parse(start)
 const firstYear=+start.slice(0,4),lastYear=new Date(Date.parse(end)-day).getUTCFullYear()
 if(firstYear<cfg.year||lastYear>cfg.year+1)return {count,total:null,lines:[]}
 const parts=[0,0,0,0]
 for(let j=0;j<count;j++){
 const m=new Date(first+j*day).getUTCMonth()
 parts[[0,0,0,1,1,2,3,3,2,1,0,0][m]]++
 }
 const lines=parts.map((n,i)=>({n,season:seasons[i],rate:cfg.rates[i]})).filter(x=>x.n)
 const total=Math.round(lines.reduce((acc,l)=>acc+l.n*Math.round(l.rate*100),0)/7)/100
 return {count,total,lines,reference:lastYear!==cfg.year}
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
