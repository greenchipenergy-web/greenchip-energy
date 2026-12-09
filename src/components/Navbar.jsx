import{useState,useRef,useEffect}from'react'
import{IMG,SOLUTIONS}from'../data/content.js'
import{PageLink}from'./ui.jsx'
import{ChevronDown,Menu,X,ArrowRight,Info,Star,Compass,ShieldCheck,Users,HardHat,Wallet,Activity,Rocket,Calculator}from'lucide-react'

const ABOUT=[['about','About GreenChip'],['values','Our Values'],['approach','Our Approach'],['ethics','Ethics & Principles'],['team','Team Members']]
const SOLS=[['solutions','All Solutions'],...SOLUTIONS.map(s=>[`sol_${s.id}`,s.title])]
const SERVICES=[['services','All Services'],['epc','EPC Detail'],['financing','Financing Models'],['assetmanagement','Asset Management'],['initiatives','New Initiatives']]
/* Mega-menu rows: [page, title, one-line description, icon] */
const SOL_ROWS=SOLUTIONS.map(s=>[`sol_${s.id}`,s.title,s.sub,s.icon])
const SVC_ROWS=[['epc','EPC Services','Design, procurement and build, start to finish',HardHat],['financing','Financing Models','CAPEX, leasing, OPEX and PPA options',Wallet],['assetmanagement','Asset Management','24/7 monitoring and O&M for 25+ years',Activity],['initiatives','New Initiatives','Green hydrogen and Bio-CNG',Rocket]]
const ABOUT_ROWS=[['about','About GreenChip','Turnkey renewable energy since 2017',Info],['values','Our Values','The principles behind our work',Star],['approach','Our Approach','Our four-stage delivery method',Compass],['ethics','Ethics & Principles','Responsible energy development',ShieldCheck],['team','Team Members','The people behind every project',Users]]
const MAIN=[['projects','Projects'],['careers','Careers'],['blogs','Blogs'],['contact','Contact'],['calculator','Calculator']]

export default function Navbar({page,setPage,onQuote}){
  const[menu,setMenu]=useState(null)
  const[mob,setMob]=useState(false)
  const[solid,setSolid]=useState(false)
  const timer=useRef(null)
  const current=page==='rooftop'?'sol_rooftop':page
  const closeAll=()=>{clearTimeout(timer.current);setMenu(null);setMob(false)}

  // Close menus when external navigation occurs (e.g., footer links, back button)
  useEffect(closeAll,[page])
  useEffect(()=>{
    const key=e=>e.key==='Escape'&&closeAll()
    window.addEventListener('nav-change',closeAll)
    window.addEventListener('keydown',key)
    return()=>{window.removeEventListener('nav-change',closeAll);window.removeEventListener('keydown',key)}
  },[])
  useEffect(()=>{document.body.style.overflow=mob?'hidden':'';return()=>{document.body.style.overflow=''}},[mob])

  useEffect(()=>{
    const on=()=>setSolid(window.scrollY>40)
    on()
    window.addEventListener('scroll',on,{passive:true})
    return()=>window.removeEventListener('scroll',on)
  },[])

  const link=([p,l],className)=>(
    <PageLink key={p} to={p} setPage={setPage} onGo={closeAll} className={className} aria-current={current===p?'page':undefined}>{l}</PageLink>
  )
  const row=([p,t,d,Icon])=>(
    <PageLink key={p} to={p} setPage={setPage} onGo={closeAll} className="mm-row" aria-current={current===p?'page':undefined}>
      <span className="mm-ico"><Icon size={18} aria-hidden="true"/></span>
      <span><b>{t}</b><small>{d}</small></span>
    </PageLink>
  )
  const col=(title,all,rows,cls='')=>(
    <div className={`mm-col ${cls}`}>
      <div className="mm-head"><p>{title}</p>{all&&<PageLink to={all} setPage={setPage} onGo={closeAll}>View all <ArrowRight size={14} aria-hidden="true"/></PageLink>}</div>
      <div className="mm-list">{rows.map(row)}</div>
    </div>
  )
  const card=(to,img,label,text)=>(
    <PageLink to={to} setPage={setPage} onGo={closeAll} className="mm-card">
      <img src={`${IMG}site/${img}`} alt="" loading="lazy"/>
      <span><b>{label} <ArrowRight size={16} aria-hidden="true"/></b><small>{text}</small></span>
    </PageLink>
  )
  const group=(id,label,pages,panel,wide)=>(
    <div className={`nav-group${wide?' wide':''}`}
      onPointerEnter={e=>{if(e.pointerType==='mouse'){clearTimeout(timer.current);setMenu(id)}}}
      onPointerLeave={e=>{if(e.pointerType==='mouse')timer.current=setTimeout(()=>setMenu(null),140)}}
      onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(null)}}>
      <button type="button" className={`nav-item${pages.some(([p])=>p===current)?' on':''}`} aria-expanded={menu===id}
        onClick={e=>setMenu(m=>m===id&&e.detail===0?null:id)}>{label}<ChevronDown size={16} aria-hidden="true"/></button>
      {menu===id&&<div className={`nav-panel${wide?' wide':''}`}>{panel}</div>}
    </div>
  )

  return(
    <nav className={`nav${solid||mob?' solid':''}`} aria-label="Main">
      <div className="nav-in">
        <PageLink to="home" setPage={setPage} onGo={closeAll} className="nav-logo" aria-label="GreenChip Energy home">
          <img className="on-light" src={`${IMG}logo1.png`} alt="" width="593" height="421"/>
          <img className="on-dark" src={`${IMG}GCE___8_-removebg-preview.png`} alt="" width="577" height="433"/>
        </PageLink>
        <div className="nav-links">
          {group('what','What we do',[...SOLS,...SERVICES],<>
            {col('Solutions','solutions',SOL_ROWS,'two')}
            {col('Services','services',SVC_ROWS)}
            {card('projects','roofrows.webp','See our projects','Rooftop, ground and storage sites built across India')}
          </>,true)}
          {group('about','About us',ABOUT,<>
            {col('About us',null,ABOUT_ROWS)}
            {card('careers','teamroof.webp','Join the crew','Open roles on site and in the office')}
          </>)}
          {MAIN.map(i=>link(i,'nav-item'))}
          <button type="button" className="btn-primary nav-cta" onClick={onQuote}>Get a quote</button>
        </div>
        <button type="button" className="nav-burger" aria-label={mob?'Close menu':'Open menu'} aria-expanded={mob} onClick={()=>setMob(!mob)}>
          {mob?<X size={26} aria-hidden="true"/>:<Menu size={26} aria-hidden="true"/>}
        </button>
      </div>
      {mob&&(
        <div className="nav-sheet">
          <section>
            {[['home','Home'],...MAIN.filter(([p])=>p!=='calculator')].map(i=>link(i))}
            <PageLink to="calculator" setPage={setPage} onGo={closeAll} className="sheet-calc" aria-current={current==='calculator'?'page':undefined}>
              <span className="mm-ico"><Calculator size={20} aria-hidden="true"/></span>
              <span><b>Solar savings calculator</b><small>See your savings and payback in seconds</small></span>
              <ArrowRight size={20} aria-hidden="true"/>
            </PageLink>
          </section>
          <section><p>Solutions</p><div className="two">{SOLS.map(i=>link(i))}</div></section>
          <section><p>Services</p><div className="two">{SERVICES.map(i=>link(i))}</div></section>
          <section><p>About us</p><div className="two">{ABOUT.map(i=>link(i))}</div></section>
        </div>
      )}
    </nav>
  )
}
