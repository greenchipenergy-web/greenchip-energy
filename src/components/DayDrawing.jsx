/* Drawn version of the solar site at hour t. Shown until the 3D site is ready,
   and kept on devices that cannot run it. */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
/* Ground plan to screen: x runs down to the right, y down to the left, z is up */
const W=620,D=420
const iso=(x,y,z=0)=>[510+(x-y)*.9,172+(x+y)*.42-z]
const pts=a=>a.map(p=>iso(...p).map(n=>n.toFixed(1)).join()).join(' ')
const path=a=>'M'+a.map(p=>iso(...p).map(n=>n.toFixed(1)).join(' ')).join('L')
const Poly=({p,c,...rest})=><polygon points={pts(p)} className={c} {...rest}/>

/* Solid box [x, y, width, depth, height, base]; k picks its colour set */
const Box=({b:[x,y,w,d,h,z=0],k='wall'})=>(
  <g className={`k-${k}`}>
    <Poly c="f-left" p={[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]]}/>
    <Poly c="f-right" p={[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]]}/>
    <Poly c="f-top" p={[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]]}/>
  </g>
)
/* Rectangles lying on a left-facing wall (constant y) or a right-facing one (constant x) */
const onLeft=(x,y,z,w,h)=>[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]]
const onRight=(x,y,z,w,h)=>[[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]]

/* Tilted table of panels, high at the back; n cells across, two deep */
function Panels({x,y,w,d=38,z=0,n=8}){
  const hi=z+20,lo=z+4,at=(a,f)=>[x+a,y+d*f,hi+(lo-hi)*f]
  return(
    <g>
      <Poly c="d-prop" p={[[x+w,y,z],[x+w,y,hi],[x+w,y+d,lo],[x+w,y+d,z]]}/>
      <Poly c="d-panel" p={[at(0,0),at(w,0),at(w,1),at(0,1)]}/>
      <Poly p={[at(0,0),at(w,0),at(w,1),at(0,1)]} fill="url(#d-sheen)"/>
      <path className="d-cell" d={path([at(0,.5),at(w,.5)])+Array.from({length:n-1},(_,i)=>path([at(w*(i+1)/n,0),at(w*(i+1)/n,1)])).join('')}/>
      <Poly c="d-frame" p={[at(0,0),at(w,0),at(w,1),at(0,1)]}/>
    </g>
  )
}

function Tree({x,y,s=1}){
  const[a,b]=iso(x,y)
  return <g transform={`translate(${a} ${b}) scale(${s})`}><path d="M0 0V-16" className="d-trunk"/><ellipse cy="-28" rx="13" ry="17" className="d-leaf"/><ellipse cx="-3.5" cy="-32" rx="7.5" ry="10" className="d-leaf2"/></g>
}

const FACTORY=[40,40,320,230,84], OFFICE=[360,130,56,140,50]
const CELLS=[[500,170,92,30,44],[500,222,92,30,44]]
const TRUCKS=[[92,276],[232,276]]
const ROOF=[58,110,162,214].flatMap(y=>[[56,y],[206,y]])
const FIELD=[[420,318],[420,368]]
const BACK_TREES=[[14,20,.9],[14,80,1.05],[14,150,.9],[14,220,1.1],[110,14,.9],[190,14,1.05],[280,14,.9],[400,20,1.1],[440,40,.85]]
const FRONT_TREES=[[14,300,.95],[14,370,1.1],[604,290,.95],[606,345,.8],[385,395,1],[386,330,.8]]
const SOLIDS=[FACTORY,OFFICE,...CELLS,...TRUCKS.map(([x,y])=>[x,y,34,84,36]),...FIELD.map(([x,y])=>[x,y,170,34,16]),[470,62,34,30,26]]
const TREES=[...BACK_TREES,...FRONT_TREES]
const DOCKS=[86,156,226,296]
const STARS=[[70,90],[190,50],[300,150],[420,60],[700,50],[830,110],[940,45],[1060,120],[1140,60],[110,210],[1010,200]]

/* Outline of a box and its shadow: hull of the footprint and the footprint pushed along the light */
function shadow([x,y,w,d,h],[sx,sy]){
  const base=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]]
  const all=[...base,...base.map(([a,b])=>[a+sx*h,b+sy*h])].sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const half=ps=>{
    const r=[]
    for(const p of ps){
      while(r.length>1){
        const[a,b]=r.slice(-2)
        if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break
        r.pop()
      }
      r.push(p)
    }
    return r.slice(0,-1)
  }
  return pts([...half(all),...half([...all].reverse())])
}

/* Lattice pylon standing at px,py */
const PX=560,PY=72
const leg=(i,z)=>{const r=20*(1-z/215)+2.5;return[PX+(i%3?r:-r),PY+(i>1?r:-r),z]}
const PYLON=[0,1,2,3].map(i=>path([leg(i,0),leg(i,212)])).join('')
  +[0,40,78,112,142,168].map((z,k,a)=>a[k+1]?[[3,2],[2,1]].map(([i,j])=>path([leg(i,z),leg(j,a[k+1])])+path([leg(j,z),leg(i,a[k+1])])).join(''):'').join('')
const ARMS=[[150,44],[184,34]]
const PYLON_ARMS=ARMS.map(([z,r])=>path([[PX,PY-r,z],[PX,PY+r,z]])+path([[PX,PY-r,z],[PX,PY,z+14],[PX,PY+r,z]])).join('')
const WIRES=ARMS.flatMap(([z,r])=>[-r,r].map(o=>{const[a,b]=iso(PX,PY+o,z-7);return`M${a} ${b-7}V${b}Q${(a+1210)/2} ${b+22} 1210 ${b-46}`})).join('')

export default function DayDrawing({t,phase}){
  const day=clamp((t-6)/12.5)                       // 0 sunrise, 1 sunset
  const sun=t>6&&t<18.5?Math.sin(day*Math.PI):0     // strength of the sun
  const x=70+day*1060, y=430-Math.sin(day*Math.PI)*345
  const night=clamp(clamp((t-18)/1.5)+clamp((6.8-t)/.8)*.5)
  const dusk=clamp(clamp(1-Math.abs(t-18)/2)+clamp(1-Math.abs(t-6.5)/1.8))
  const charge=t<9?.15:t<15?.15+(t-9)/6*.85:t<18.5?1-(t-15)/3.5*.15:.85-(t-18.5)/3.5*.6
  const side=1-2*day, light=[.3+side*.75,.3-side*.75]   // the sun sits behind the site, so shadows fall forward
  const lamps=clamp(night+dusk*.5)
  const flow=(route,on,back)=>(
    <g className={`flow${on?' on':''}`}>
      <path d={path(route)} className="flow-bed"/>
      {on&&<path d={path(route)} className="flow-glow"/>}
      {on&&<path d={path(route)} className="flow-dash" strokeDashoffset={(back?1:-1)*t*46}/>}
    </g>
  )
  const cells=b=>Array.from({length:6},(_,i)=>i/6<charge-.02&&<Poly key={i} c="d-fill" p={onLeft(b[0]+10+i*12.2,b[1]+b[3],16,9.5,12)}/>)
  return(
      <svg viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          {['day','dusk','night'].map(k=><linearGradient key={k} id={`d-${k}`} x2="0" y2="1"><stop className={`s-${k}1`}/><stop offset="1" className={`s-${k}2`}/></linearGradient>)}
          <radialGradient id="d-halo"><stop offset=".2" className="s-halo" stopOpacity=".85"/><stop offset="1" className="s-halo" stopOpacity="0"/></radialGradient>
          <radialGradient id="d-lamp"><stop className="s-sun" stopOpacity=".6"/><stop offset="1" className="s-sun" stopOpacity="0"/></radialGradient>
          <linearGradient id="d-sheen" gradientUnits="userSpaceOnUse" x1={x-330} y1="200" x2={x+330} y2="420">
            <stop className="s-sheen" stopOpacity="0"/><stop offset=".5" className="s-sheen" stopOpacity={sun*.75}/><stop offset="1" className="s-sheen" stopOpacity="0"/>
          </linearGradient>
          <clipPath id="d-plot"><polygon points={pts([[0,0],[W,0],[W,D],[0,D]])}/></clipPath>
        </defs>

        {/* sky */}
        <rect width="1200" height="660" fill="url(#d-day)"/>
        <rect width="1200" height="660" fill="url(#d-dusk)" opacity={clamp(dusk*1.7)}/>
        <rect width="1200" height="660" fill="url(#d-night)" opacity={night}/>
        <g className="d-star" opacity={night}>{STARS.map(([a,b])=><circle key={a} cx={a} cy={b} r="2"/>)}</g>
        <g opacity={t>5.9&&t<18.8?1:0}><circle cx={x} cy={y} r="170" fill="url(#d-halo)"/><circle cx={x} cy={y} r="38" className="d-sun"/></g>

        {/* plot of land */}
        <g className="k-earth">
          <Poly c="f-left" p={[[0,D,-26],[W,D,-26],[W,D,0],[0,D,0]]}/>
          <Poly c="f-right" p={[[W,0,-26],[W,D,-26],[W,D,0],[W,0,0]]}/>
        </g>
        <Poly c="d-grass" p={[[0,0],[W,0],[W,D],[0,D]]}/>
        <Poly c="d-yard" p={[[34,270],[368,270],[368,D],[34,D]]}/>
        <Poly c="d-pad" p={[[482,152],[610,152],[610,270],[482,270]]}/>
        <Poly c="d-pad" p={[[456,30],[606,30],[606,116],[456,116]]}/>
        <path className="d-bay" d={DOCKS.concat(366).map(a=>path([[a-13,274],[a-13,362]])).join('')}/>
        <g clipPath="url(#d-plot)" className="d-shade" opacity={sun*.34}>
          {SOLIDS.map((b,i)=><polygon key={i} points={shadow(b,light)}/>)}
          {TREES.map(([a,b,s],i)=><polygon key={i} points={shadow([a-5,b-5,10,10,38*s],light)}/>)}
        </g>

        {/* cables: factory to grid, factory to battery, ground array to battery */}
        {flow([[360,88],[470,88]],phase<2,phase===0)}
        {flow([[416,212],[500,212]],phase>0,phase>1)}
        {flow([[546,318],[546,252]],phase===1||phase===2)}

        {/* site, back to front */}
        {BACK_TREES.map(([a,b,s])=><Tree key={`${a}-${b}`} x={a} y={b} s={s}/>)}
        <Box b={FACTORY}/>
        <Poly c="d-roof" p={[[46,46,84],[354,46,84],[354,264,84],[46,264,84]]}/>
        {ROOF.map(([a,b])=><Panels key={`${a}-${b}`} x={a} y={b} w={140} z={84}/>)}
        <Poly c="d-band" p={onLeft(40,270,66,320,8)}/>
        <Poly c="d-band" p={onRight(360,40,66,230,8)}/>
        {DOCKS.map(a=><g key={a}><Poly c="d-door" p={onLeft(a,270,4,44,42)}/><path className="d-slat" d={[14,24,34].map(z=>path([[a,270,z],[a+44,270,z]])).join('')}/></g>)}
        <path d={PYLON} className="d-pylon"/><path d={PYLON_ARMS} className="d-pylon arm"/><path d={WIRES} className="d-wire"/>
        <Box b={[470,62,34,30,26]} k="steel"/>
        <Box b={OFFICE}/>
        <Poly c="d-glass" p={onRight(416,140,10,120,12)}/><Poly c="d-glass" p={onRight(416,140,30,120,12)}/>
        <Poly c="d-glass" p={onLeft(368,270,8,40,34)}/>
        {CELLS.map(b=><g key={b[1]}>
          <Box b={b} k="steel"/>
          <Poly c="d-slot" p={onLeft(b[0]+7,b[1]+b[3],13,78,18)}/>
          {cells(b)}
          <path className="d-vent" d={[7,12,17,22].map(o=>path([[592,b[1]+o,10],[592,b[1]+o,34]])).join('')}/>
        </g>)}
        {TRUCKS.map(([a,b])=><g key={a}><Box b={[a,b,34,58,32,6]} k="steel"/><Box b={[a+2,b+61,30,20,23,5]} k="cab"/><Poly c="d-glass" p={onLeft(a+6,b+81,16,22,9)}/></g>)}
        {FIELD.map(([a,b])=><Panels key={b} x={a} y={b} w={170} d={34} n={10}/>)}
        {FRONT_TREES.map(([a,b,s])=><Tree key={`${a}-${b}`} x={a} y={b} s={s}/>)}

        {/* evening tint, then everything that gives off light */}
        <rect width="1200" height="660" className="t-dusk" opacity={dusk*.16}/>
        <rect width="1200" height="660" className="t-night" opacity={night*.58}/>
        <g opacity={lamps}>
          {DOCKS.map(a=>{const[cx,cy]=iso(a+22,292);return <ellipse key={a} cx={cx} cy={cy} rx="46" ry="22" fill="url(#d-lamp)"/>})}
          <Poly c="d-lit" p={onRight(416,140,10,120,12)}/><Poly c="d-lit" p={onRight(416,140,30,120,12)}/><Poly c="d-lit" p={onLeft(368,270,8,40,34)}/>
          {DOCKS.map(a=><Poly key={a} c="d-lit" p={onLeft(a+10,270,52,24,5)}/>)}
          <path className="d-mullion" d={[160,180,200,220,240].map(b=>path([[416,b,10],[416,b,22]])+path([[416,b,30],[416,b,42]])).join('')}/>
        </g>
        {cells(CELLS[1])}
        {phase===3&&flow([[418,212],[456,212]],true,true)}
        <g opacity={night*.4} className="d-moonlit"><path d={PYLON+PYLON_ARMS+WIRES}/></g>
      </svg>
  )
}
