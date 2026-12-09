import{useState,useRef,useEffect,useMemo}from'react'
import{IMG,SOLUTIONS,PARTNERS}from'../data/content.js'
import{estimate,inr,draft,lifetime,ESC,DEG}from'../data/solar.js'
import LifeChart,{short}from'../components/LifeChart.jsx'
import{PageLink,Head,Num}from'../components/ui.jsx'
import{FAQ}from'../data/faq.js'
import{Pause,Play,Plus}from'lucide-react'

const SITE=`${IMG}site/`

/* Live estimate: same sums as the calculator page, which opens on these values */
function Estimate({setPage,calc}){
  const{type,bill,setBill,pick}=calc
  const r=estimate(bill,type)
  return(
    <div className="est">
      <div className="seg" role="group" aria-label="Type of property">
        {[['commercial','Business'],['home','Home']].map(([v,l])=><button key={v} type="button" aria-pressed={type===v} onClick={()=>pick(v)}>{l}</button>)}
      </div>
      <label htmlFor="hero-bill">Your monthly electricity bill</label>
      <div className="calc-amount"><span>₹</span><input id="hero-bill" type="number" inputMode="numeric" min="0" value={bill||''} onChange={e=>setBill(Math.max(0,Number(e.target.value)))}/></div>
      <dl aria-live="polite">
        <div><dt>Saved a year</dt><dd><Num value={r.annSav} format={inr}/></dd></div>
        <div><dt>Pays back in</dt><dd><Num value={r.payback} digits={1}/> years</dd></div>
      </dl>
      <PageLink to="calculator" setPage={p=>{Object.assign(draft,{bill,type});setPage(p)}} className="btn-primary">See full estimate</PageLink>
    </div>
  )
}

/* Two films that take turns: each plays for TURN seconds, then fades into the other */
const TURN=7
/* Headline pairs that flip in turn, every LINE_MS */
const LINES=[['Industry','Decarbonisation'],['Shaping the','Energy Transition'],['Digitalising &','Decentralising Energy']]
const LINE_MS=5500
function FlipHead(){
  const[n,setN]=useState(0)
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t=setInterval(()=>setN(i=>(i+1)%LINES.length),LINE_MS)
    return()=>clearInterval(t)
  },[])
  const[a,b]=LINES[n]
  return(
    <h1 className="hero-head" aria-live="polite">
      <span key={`a${n}`} className="hero-flip">{a}</span>
      <span key={`b${n}`} className="hero-flip hero-flip-2">{b}</span>
    </h1>
  )
}
const FILMS=['/videos/hero-1.mp4','/videos/hero-wind.mp4']
function Hero({setPage,calc}){
  const films=useRef([])
  const switching=useRef(false)
  const[on,setOn]=useState(0)
  const[playing,setPlaying]=useState(false)
  const[ready,setReady]=useState(false)   // the second film loads once the first is running
  // Pre-rendered HTML leaves out `muted`, and browsers only autoplay muted video
  const start=v=>v&&(v.muted=true)&&v.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false))
  useEffect(()=>{
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start(films.current[0])
  },[])
  const next=i=>{
    if(switching.current) return
    switching.current=true
    const n=(i+1)%FILMS.length,v=films.current[n]
    v.currentTime=0;v.muted=true
    v.play().then(()=>setOn(n)).catch(e=>{
      // AbortError means the visitor pressed pause; anything else replays the current film
      if(e.name!=='AbortError'){films.current[i].currentTime=0;start(films.current[i])}
    }).finally(()=>{switching.current=false})
  }
  // The outgoing film keeps moving while it fades, then stops
  const tick=(i,v)=>{
    if(i===on){if(v.currentTime>=TURN&&!v.paused)next(i)}
    else if(v.currentTime>=TURN+2)v.pause()
  }
  const toggle=()=>{
    if(playing){films.current.forEach(v=>v.pause());setPlaying(false)}
    else start(films.current[on])
  }
  return(
    <section className="hero">
      {FILMS.map((src,i)=>(
        <video key={src} ref={v=>{films.current[i]=v}} className={`hero-film${i===on?' on':''}`} src={i===0||ready?src:undefined} poster={i===0?`${SITE}hero.webp`:undefined}
          muted playsInline preload={i===0?'metadata':'auto'} aria-hidden="true" onPlaying={()=>setReady(true)} onTimeUpdate={e=>tick(i,e.currentTarget)}/>
      ))}
      <button type="button" className="hero-pause" onClick={toggle} aria-label={playing?'Pause background video':'Play background video'}>
        {playing?<Pause size={18} aria-hidden="true"/>:<Play size={18} aria-hidden="true"/>}
      </button>
      <div className="hero-in">
        <div className="hero-copy">
          <FlipHead/>
          <p>Turnkey solar &amp; renewable energy solutions for commercial, industrial &amp; public sectors across India. Cut energy bills up to <strong>70%</strong>.</p>
          <PageLink to="solutions" setPage={setPage} className="btn-ghost">Explore solutions</PageLink>
        </div>
        <Estimate setPage={setPage} calc={calc}/>
      </div>
    </section>
  )
}

function Logos(){
  return(
    <section className="marquee" aria-label="Trusted by leading brands">
      <p>Trusted by<br/>leading brands</p>
      <div className="marquee-view">
        <div className="marquee-track">{[...PARTNERS,...PARTNERS].map((p,i)=><img key={i} src={`${IMG}partners/${p}`} alt=""/>)}</div>
      </div>
    </section>
  )
}

function Intro({setPage}){
  return(
    <section className="section">
      <div className="intro-top">
        <h2>We design, build and look after solar plants across India</h2>
        <div className="prose-col">
          <p>GreenChip Energy delivers bespoke photovoltaic systems for new builds, refurbishments and existing buildings, from design and consultation through to installation and performance monitoring.</p>
          <div className="actions">
            <PageLink to="about" setPage={setPage} className="btn-outline">Our story</PageLink>
            <PageLink to="team" setPage={setPage} className="btn-outline">Meet the team</PageLink>
          </div>
        </div>
      </div>
      <div className="bento">
        <div className="photo w2 h2"><img src={`${SITE}crew.webp`} alt="Installers in helmets and safety vests fixing solar panels on a curved metal roof" loading="lazy"/></div>
        <div className="tile lime"><b>500+ MW</b><span>Projects delivered</span></div>
        <div className="tile"><b>100+</b><span>Happy clients</span></div>
        <div className="tile"><b>16 years</b><span>Experience</span></div>
        <div className="tile dark"><b>50+ GWh</b><span>Clean energy generated</span></div>
      </div>
    </section>
  )
}

/* Mosaic order: each large tile sits beside four smaller cells */
const MOSAIC=[['rooftop','big'],['ground'],['solarpark'],['bess','wide'],['carport'],['hybrid'],['floating','big'],['substation'],['wind']]
const SolutionsMosaic=({setPage})=>(
  <section className="section">
    <Head title="From a single rooftop to a utility-scale park" side={<PageLink to="solutions" setPage={setPage} className="btn-outline">All solutions</PageLink>}/>
    <div className="mosaic">
      {MOSAIC.map(([id,size])=>{
        const s=SOLUTIONS.find(x=>x.id===id)
        return(
          <PageLink key={id} to={`sol_${id}`} setPage={setPage} className={size}>
            <img src={`${IMG}${s.photo}`} alt="" loading="lazy"/>
            <div><h3>{s.title}</h3><p>{s.tagline}</p></div>
          </PageLink>
        )
      })}
    </div>
  </section>
)

function Services({setPage}){
  const items=[
    ['epc','substation','EPC services','Single-point responsibility from feasibility study through commissioning. We manage design, procurement, civil and electrical works, and performance monitoring.'],
    ['financing','roofcity','Financing models','CAPEX loans, deferred payment, leasing and PPA/RESCO, with zero upfront options available.'],
    ['assetmanagement','roofwide','Asset management','24/7 monitoring and preventive maintenance to protect your returns over 25+ years.'],
  ]
  return(
    <section className="section flush">
      <Head title="One partner, from feasibility study to year 25"/>
      <div className="svc">
        {items.map(([p,img,t,d])=>(
          <PageLink key={p} to={p} setPage={setPage}>
            <div className="photo"><img src={`${SITE}${img}.webp`} alt="" loading="lazy"/></div>
            <h3>{t}</h3>
            <p>{d}</p>
          </PageLink>
        ))}
      </div>
    </section>
  )
}

function WhyUs(){
  const pts=[
    ['Proven at every scale','A track record across commercial, industrial and utility-scale solar projects.'],
    ['End-to-end EPC','Design, procurement, civil, electrical, commissioning and O&M, with full accountability.'],
    ['Flexible financing','Zero-down OPEX/RESCO options to CAPEX loans, to fit your budget and business model.'],
    ['Top floating solar provider',"Among India's leading floating solar panel providers, with projects on reservoirs and industrial ponds."],
  ]
  return(
    <section className="section tint">
      <div className="why">
        <div className="photo"><img src={`${SITE}lake.webp`} alt="Rows of floating solar panels on a reservoir with hills behind" width="1024" height="768" loading="lazy"/></div>
        <div>
          <h2>100+ professionals behind every plant</h2>
          <dl>{pts.map(([t,d])=><div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}

function Testimonials(){
  const items=[
    {name:'Ramesh K.',role:'Facilities Manager',text:'GreenChip delivered our rooftop PV system on-time and reduced our energy bill by 62%. Excellent technical support.'},
    {name:'Anita S.',role:'Director',text:'Professional team, great execution and transparent financing options. Our plant is now a reliable asset.'},
    {name:'Vikram P.',role:'Operations Head',text:'Seamless EPC delivery and top-notch O&M services. Performance has exceeded expectations.'},
  ]
  return(
    <section className="section">
      <Head title="What our clients say"/>
      <div className="quotes">
        {items.map(t=>(
          <figure key={t.name}>
            <blockquote>“{t.text}”</blockquote>
            <figcaption>{t.name}<span>{t.role}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

const SITES=[
  ['campus','Campus solar','Rooftop, carport and ground arrays on one site','Aerial view of a campus with solar arrays across its roofs and grounds'],
  ['roofblue','Warehouse roof','Panels across a blue metal industrial roof','Aerial view of a blue warehouse roof fitted with panels'],
  ['arraysky','Ground mounted','Open-land array with hills on the horizon','Ground-mounted panels with low hills on the horizon'],
]
const Gallery=({setPage})=>(
  <section className="section tint">
    <Head title="On site, across India" side={<PageLink to="projects" setPage={setPage} className="btn-outline">See all projects</PageLink>}/>
    <div className="pic-grid">
      {SITES.map(([f,title,text,alt])=>(
        <PageLink key={f} to="projects" setPage={setPage} className="pic-card">
          <div className="photo"><img src={`${SITE}${f}.webp`} alt={alt} loading="lazy"/></div>
          <h3>{title}</h3>
          <p>{text}</p>
        </PageLink>
      ))}
    </div>
  </section>
)

const Faq=()=>(
  <section className="section">
    <div className="faq">
      <h2>Solar questions, answered</h2>
      <div>{FAQ.map(([q,a])=><details key={q} name="faq"><summary><h3>{q}</h3><Plus size={22} aria-hidden="true"/></summary><p>{a}</p></details>)}</div>
    </div>
  </section>
)

function Close({setPage}){
  const[bill,setBill]=useState('')
  const go=e=>{
    e.preventDefault()
    // Small bills open the home estimate, larger ones the business one; both can be switched there
    if(+bill>0)Object.assign(draft,{bill:+bill,type:+bill<10000?'home':'commercial'})
    setPage('calculator')
  }
  return(
    <section className="close field">
      <div className="close-copy">
        <h2>Ready to go solar?</h2>
        <p className="lead">Work out your savings from one electricity bill.</p>
        <form className="bill" onSubmit={go}>
          <label htmlFor="close-bill" className="visually-hidden">Monthly electricity bill in rupees</label>
          <span aria-hidden="true">₹</span>
          <input id="close-bill" type="number" inputMode="numeric" min="1" placeholder="Monthly bill" value={bill} onChange={e=>setBill(e.target.value)}/>
          <button type="submit" className="btn-primary">Calculate my savings</button>
        </form>
        <p className="close-alt">Prefer to talk? <PageLink to="contact" setPage={setPage}>Contact us</PageLink></p>
      </div>
      <div className="photo"><img src={`${SITE}roofteal.webp`} alt="Rows of solar panels either side of a walkway on a long metal roof at dusk" loading="lazy"/></div>
    </section>
  )
}

/* 25 years of owning the system; shares its bill with the hero estimate */
const CHIPS={home:[2000,3000,5000,10000],commercial:[20000,50000,100000,500000]}
function Savings({setPage,calc}){
  const{type,bill,setBill,pick}=calc
  const r=useMemo(()=>estimate(bill,type),[bill,type])
  const life=useMemo(()=>lifetime(r),[r])
  const after=Math.max(0,Math.round(bill-r.annSav/12))
  const cut=bill>0?Math.min(100,Math.round((1-after/bill)*100)):0
  return(
    <section className="section">
      <div className="life">
        <div className="life-head">
          <div>
            <h2>Your next 25 years with solar</h2>
            <p>Pick a monthly bill, then drag across the chart to see where you stand in any year.</p>
          </div>
          <dl className="life-kpi">
            <div><dt>Saved over 25 years</dt><dd><Num value={life.total} format={short}/></dd></div>
            <div><dt>Return on cost</dt><dd><Num value={Number(life.roi.toFixed(1))} digits={1}/>×</dd></div>
            <div><dt>Break-even in</dt><dd><Num value={Number(life.even.toFixed(1))} digits={1}/> yrs</dd></div>
          </dl>
        </div>
        <div className="life-pick">
          <div className="seg" role="group" aria-label="Type of property">
            {[['home','Home'],['commercial','Business']].map(([v,l])=><button key={v} type="button" aria-pressed={type===v} onClick={()=>pick(v)}>{l}</button>)}
          </div>
          <div className="chips" role="group" aria-label="Monthly electricity bill">
            {CHIPS[type].map(v=><button key={v} type="button" className="calc-chip" aria-pressed={bill===v} onClick={()=>setBill(v)}>{short(v)}/mo</button>)}
          </div>
        </div>
        <div className="life-grid">
          <LifeChart life={life} title={`On a ${inr(bill)} monthly bill`}/>
          <div className="life-bill">
            <p>Your monthly bill</p>
            <div className="bars">
              <div><span style={{'--h':'100%'}}><b>{inr(Math.round(bill))}</b></span><small>Today</small></div>
              <div><span className="after" style={{'--h':`${Math.max(4,100-cut)}%`}}><b>{after===0?'≈ ₹0':inr(after)}</b></span><small>With solar</small></div>
            </div>
            <p className="cut"><Num value={cut}/>% lower, every month</p>
            <PageLink to="calculator" setPage={p=>{Object.assign(draft,{bill,type});setPage(p)}} className="btn-primary">Get your full estimate</PageLink>
          </div>
        </div>
        <small className="life-note">Assumes grid tariffs rise {ESC*100}% a year and panels lose {DEG*100}% of output a year. Indicative only.</small>
      </div>
    </section>
  )
}

export default function Home({setPage}){
  const[type,setType]=useState('commercial')
  const[bill,setBill]=useState(50000)
  const calc={type,bill,setBill,pick:t=>{setType(t);setBill(t==='home'?3000:50000)}}
  return(
    <>
      <Hero setPage={setPage} calc={calc}/>
      <Logos/>
      <Intro setPage={setPage}/>
      <Savings setPage={setPage} calc={calc}/>
      <SolutionsMosaic setPage={setPage}/>
      <Services setPage={setPage}/>
      <WhyUs/>
      <Testimonials/>
      <Gallery setPage={setPage}/>
      <Faq/>
      <Close setPage={setPage}/>
    </>
  )
}
