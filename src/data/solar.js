/* One solar estimate, used by the hero and by the calculator page. */
export function estimate(bill,type){
  const rpu=type==='home'?6.5:8.5
  const units=bill/rpu
  // ~1420 kWh per kW a year, so units/130 covers about 91% of what the site uses:
  // the bill drops sharply but never below the fixed charges
  const kwp=Math.max(type==='home'?1:3,parseFloat((units/130).toFixed(1)))
  const annUnits=Math.round(kwp*1420)
  const annSav=Math.round(annUnits*rpu)
  const area=Math.round(kwp*80)
  const unitCost = type==='home' ? 70000 : 40000
  const base=Math.round(kwp*unitCost)
  const subsidy=(type==='home'&&kwp<=12)?78000:0
  const eff=Math.max(0,base-subsidy)
  const payback=eff>0?parseFloat((eff/annSav).toFixed(1)):0
  const co2=Math.round(annUnits*0.82)
  const trees=Math.round(co2/21)
  return{kwp,annUnits,annSav,area,base,subsidy,eff,payback,co2,trees}
}
export const inr=n=>`₹${n.toLocaleString('en-IN')}`
/* What the visitor last typed in the hero, so the calculator page opens on it. */
export const draft={bill:3000,type:'home'}

/* 25 years of owning the system: tariffs rise ESC a year, panels lose DEG of output a year.
   pos[y] is money ahead (or behind) at the end of year y, after paying the effective cost. */
export const YEARS=25, ESC=0.03, DEG=0.005
export function lifetime(r){
  const pos=[-r.eff]
  let total=0
  for(let y=1;y<=YEARS;y++){
    total+=r.annSav*Math.pow(1+ESC,y-1)*Math.pow(1-DEG,y-1)
    pos.push(Math.round(total-r.eff))
  }
  const k=pos.findIndex(v=>v>=0)
  // Year (with fraction) where the line crosses zero
  const even=k<=0?0:k-1+(-pos[k-1])/(pos[k]-pos[k-1])
  return{pos,total:Math.round(total),net:pos[YEARS],even,roi:r.eff>0?total/r.eff:0}
}
