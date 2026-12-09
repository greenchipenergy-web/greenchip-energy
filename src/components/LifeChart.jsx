import{useState}from'react'
import{inr,YEARS}from'../data/solar.js'

/* Short rupee label for chart axes: ₹3.2L, ₹1.1Cr */
export const short=v=>{const a=Math.abs(v),s=v<0?'−':'';return a>=1e7?`${s}₹${(a/1e7).toFixed(1)}Cr`:a>=1e5?`${s}₹${(a/1e5).toFixed(1)}L`:a>=1e3?`${s}₹${Math.round(a/1e3)}k`:`${s}₹${Math.round(a)}`}

/* 25-year cash position: starts below zero at the cost of the system, climbs with each year's savings */
export default function LifeChart({life,title='Your 25 years with solar'}){
  const[year,setYear]=useState(10)
  const W=640,H=210,P={l:8,r:8,t:18,b:26}
  const lo=Math.min(0,...life.pos),hi=Math.max(1,...life.pos)
  const x=y=>P.l+(y/YEARS)*(W-P.l-P.r)
  const yv=v=>P.t+(hi-v)/(hi-lo)*(H-P.t-P.b)
  const line=life.pos.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${yv(v).toFixed(1)}`).join('')
  const area=`${line}L${x(YEARS)},${yv(0)}L${x(0)},${yv(0)}Z`
  const at=life.pos[year]
  const pick=e=>{
    const b=e.currentTarget.getBoundingClientRect()
    setYear(Math.max(0,Math.min(YEARS,Math.round(((e.clientX-b.left)/b.width*W-P.l)/(W-P.l-P.r)*YEARS))))
  }
  return(
    <div className="life-chart">
      <div className="life-top">
        <p>{title}</p>
        <div className="life-tip"><b>Year {year}</b><span className={at>=0?'up':'down'}>{at>=0?'Ahead by ':'To recover '}{short(Math.abs(at))}</span></div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Break-even in year ${life.even.toFixed(1)}, ${inr(life.net)} ahead after ${YEARS} years`}
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pick(e)}} onPointerMove={e=>{if(e.buttons||e.pointerType==='mouse')pick(e)}}>
        <defs>
          <linearGradient id="lifeUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--color-lime)" stopOpacity=".45"/><stop offset="1" stopColor="var(--color-lime)" stopOpacity="0"/></linearGradient>
          <clipPath id="lifeAbove"><rect x="0" y="0" width={W} height={yv(0)}/></clipPath>
          <clipPath id="lifeBelow"><rect x="0" y={yv(0)} width={W} height={H}/></clipPath>
        </defs>
        {[0,5,10,15,20,25].map(t=><g key={t}><line x1={x(t)} x2={x(t)} y1={P.t} y2={H-P.b} className="life-grid-l"/><text x={x(t)} y={H-6} textAnchor={t===0?'start':t===25?'end':'middle'}>{t===0?'Today':`Yr ${t}`}</text></g>)}
        <path d={area} fill="url(#lifeUp)" clipPath="url(#lifeAbove)"/>
        <path d={area} className="life-debt" clipPath="url(#lifeBelow)"/>
        <line x1={P.l} x2={W-P.r} y1={yv(0)} y2={yv(0)} className="life-zero"/>
        <path d={line} className="life-line" pathLength="1" key={line.length+String(life.net)}/>
        {life.even>0&&life.even<=YEARS&&<g className="life-even" transform={`translate(${x(life.even)},${yv(0)})`}><circle r="6"/><text y="-12" textAnchor="middle">Break-even</text></g>}
        <line x1={x(year)} x2={x(year)} y1={P.t} y2={H-P.b} className="life-cursor"/>
        <circle cx={x(year)} cy={yv(at)} r="7" className="life-dot"/>
      </svg>
      <input type="range" min="0" max={YEARS} value={year} onChange={e=>setYear(Number(e.target.value))} aria-label="Year to inspect" aria-valuetext={`Year ${year}: ${at>=0?'ahead by':'still to recover'} ${inr(Math.abs(at))}`} className="life-range"/>
    </div>
  )
}

