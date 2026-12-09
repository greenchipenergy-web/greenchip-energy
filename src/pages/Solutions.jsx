import{IMG,SOLUTIONS}from'../data/content.js'
import PageHero from'../components/PageHero.jsx'
import{PageLink,Head,Figures}from'../components/ui.jsx'
import{Check}from'lucide-react'

const SolutionCard=({s,setPage,full})=>(
  <PageLink to={`sol_${s.id}`} setPage={setPage} className="pic-card">
    <div className="photo"><img src={`${IMG}${s.photo}`} alt="" loading="lazy"/></div>
    <p className="meta">{s.sub}</p>
    <h3>{s.title}</h3>
    {full&&<p>{s.tagline}</p>}
  </PageLink>
)

/* ── All 9 Solutions listing ──────────────────── */
export function Solutions({setPage}){
  return(
    <>
      <PageHero title="Our Solutions" subtitle="Comprehensive renewable energy solutions for every scale and application across India."/>
      <section className="section">
        <div className="pic-grid">{SOLUTIONS.map(s=><SolutionCard key={s.id} s={s} setPage={setPage} full/>)}</div>
      </section>
    </>
  )
}

/* ── Individual solution page ─────────────────── */
export function SolutionDetail({id,setPage}){
  const sol=SOLUTIONS.find(s=>s.id===id)||SOLUTIONS[0]
  return(
    <>
      <PageHero title={sol.title} subtitle={sol.tagline} img={`${IMG}${sol.photo}`} breadcrumb={`Solutions → ${sol.title}`}/>
      <section className="section">
        {sol.stats&&<Figures className="three small" items={sol.stats}/>}
      </section>
      <section className="section flush">
        <div className="split top">
          <div className="prose-col">
            <h2>{sol.sub}</h2>
            <p className="lead">{sol.intro}</p>
            {sol.body&&<p>{sol.body}</p>}
            {sol.body2&&<p>{sol.body2}</p>}
            <div className="actions">
              <PageLink to="calculator" setPage={setPage} className="btn-primary">Calculate savings</PageLink>
              <PageLink to="contact" setPage={setPage} className="btn-outline">Get a quote</PageLink>
            </div>
          </div>
          <div className="prose-col">
            <h3 style={{marginBottom:'var(--space-md)'}}>Why choose {sol.title}?</h3>
            <ul className="ticks one">{sol.benefits.map(b=><li key={b}><Check size={20} aria-hidden="true"/>{b}</li>)}</ul>
          </div>
        </div>
      </section>
      {sol.sections&&(
        <section className="section flush">
          <div className="rows">{sol.sections.map(s=><article key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>
        </section>
      )}
      {sol.gallery&&(
        <section className="section flush">
          <Head title="Project gallery"/>
          <div className="rg-4">
            {sol.gallery.map((g,i)=><div key={g} className="photo" style={{aspectRatio:'1'}}><img src={`${IMG}${g}`} alt={`${sol.title} project ${i+1}`} loading="lazy"/></div>)}
          </div>
        </section>
      )}
      <section className="section tint">
        <Head title="More solutions" side={<PageLink to="solutions" setPage={setPage} className="btn-outline">View all</PageLink>}/>
        <div className="pic-grid">{SOLUTIONS.filter(s=>s.id!==sol.id).slice(0,3).map(s=><SolutionCard key={s.id} s={s} setPage={setPage}/>)}</div>
      </section>
    </>
  )
}
