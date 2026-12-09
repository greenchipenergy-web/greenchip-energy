import{pathForPage}from'../data/seo.js'
import{useGlide}from'../hooks/index.js'

/* A real link for every internal page: crawlable and openable in a new tab,
   while a plain click still goes through the app's own router. */
export function PageLink({to,setPage,onGo,children,...rest}){
  const click=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return
    e.preventDefault()
    setPage(to)
    window.scrollTo(0,0)
    onGo?.()
  }
  return <a href={pathForPage(to)} onClick={click} {...rest}>{children}</a>
}

export const Head=({title,children,side})=>(
  <div className="head">
    <h2>{title}</h2>
    {children&&<p className="lead">{children}</p>}
    {side&&<div className="head-side">{side}</div>}
  </div>
)

export const Figures=({items,className=''})=>(
  <dl className={`figures ${className}`}>
    {items.map(([n,l])=><div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}
  </dl>
)

export const OfficeMap=()=>(
  <div className="map">
    <iframe title="GreenChip Office Location" src="https://www.google.com/maps?q=17.4251103,78.4031862&z=17&output=embed" height="420" allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
  </div>
)

export const EPC_STEPS=[
  ['Engineering','Feasibility study, system design and simulation.'],
  ['Procurement','Sourcing high quality components, delivered on time.'],
  ['Construction','Professional installation, testing and safety compliance.'],
  ['Commissioning & handover','Performance testing, handover and support.'],
]
export const EpcSteps=()=>(
  <ol className="steps">{EPC_STEPS.map(([t,d])=><li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
)

/* A figure that counts to its new value. Screen readers get only the final one. */
export function Num({value,digits=0,format=v=>v.toLocaleString('en-IN')}){
  const shown=useGlide(value)
  return(
    <span className={`num${shown===value?'':' moving'}`}>
      <span aria-hidden="true">{format(shown===value?value:Number(shown.toFixed(digits)))}</span>
      <span className="visually-hidden">{format(value)}</span>
    </span>
  )
}
