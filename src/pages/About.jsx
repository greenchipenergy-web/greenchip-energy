import{IMG,VALUES,ETHICS,APPROACH}from'../data/content.js'
import PageHero from'../components/PageHero.jsx'
import{PageLink,Head,Figures,EpcSteps}from'../components/ui.jsx'

const SITE=`${IMG}site/`

/* ══ ABOUT ════════════════════════════════════ */
export function About({setPage}){
  return(
    <>
      <PageHero title="About GreenChip Energy" subtitle="Leading turnkey renewable energy solutions across India since 2017." img={`${SITE}campus.webp`} breadcrumb="About Us"/>
      <section className="section">
        <div className="split">
          <div className="prose-col">
            <h2>Pioneers of solar and renewable energy</h2>
            <p>GreenChip Energy is a leading turnkey solution provider of photovoltaic systems in rural and urban India. We create and deliver bespoke solar energy solutions to the commercial, industrial and public sectors for new build, refurbishment projects and existing buildings.</p>
            <p>With our leading expertise in system design and installation, we provide integrated renewable energy, from design and consultation right through to installation and performance monitoring.</p>
            <div className="actions">
              <PageLink to="values" setPage={setPage} className="btn-primary">Our values</PageLink>
              <PageLink to="team" setPage={setPage} className="btn-outline">Meet the team</PageLink>
              <PageLink to="approach" setPage={setPage} className="btn-outline">Our approach</PageLink>
            </div>
          </div>
          <div className="photo"><img src={`${SITE}teamroof.webp`} alt="GreenChip installation crew in helmets and safety vests fitting a solar panel on an industrial roof" loading="lazy"/></div>
        </div>
      </section>
      <section className="section flush">
        <Figures items={[['50+ MW','Installed capacity'],['50+ GWh','Energy generated'],['400+','Happy clients'],['16 years','Industry experience']]}/>
      </section>
      <section className="section tint">
        <div className="split">
          <div className="photo"><img src={`${SITE}floating.webp`} alt="Floating solar array on a lake below green hills" loading="lazy"/></div>
          <div className="prose-col">
            <h2>Experienced people, exceptional results</h2>
            <p>GreenChip Energy is known for offering premium, affordable, and customised renewable energy solutions within the specified time frames. Our team has 100+ professionals.</p>
            <p>We are amongst the top service providers of floating solar panels in India. We are continuously striving to develop cutting-edge products and are currently working on hydrogen electrolysers that will soon be made available for our clients.</p>
          </div>
        </div>
      </section>
    </>
  )
}

/* ══ VALUES ═══════════════════════════════════ */
export function Values(){
  return(
    <>
      <PageHero title="Our Values" subtitle="The principles that guide everything we do at GreenChip Energy." img={`${SITE}roofwide.webp`} breadcrumb="About Us → Values"/>
      <section className="section">
        <Head title="What we stand for"/>
        <div className="rows">{VALUES.map(v=><article key={v.title}><h3>{v.title}</h3><p>{v.desc}</p></article>)}</div>
      </section>
      <section className="section field">
        <div className="head" style={{marginBottom:0}}>
          <h2>Building a greener tomorrow</h2>
          <p className="lead" style={{color:'inherit'}}>Our values are the foundation of every project, every relationship, and every innovation we bring to renewable energy.</p>
        </div>
      </section>
    </>
  )
}

/* ══ APPROACH ═════════════════════════════════ */
export function Approach(){
  return(
    <>
      <PageHero title="Our Approach" subtitle="A proven four-stage methodology for delivering exceptional renewable energy projects." img={`${SITE}rig.webp`} breadcrumb="About Us → Approach"/>
      <section className="section">
        <Head title="Our strategic approach">From small companies to huge industrial complexes, our 100+ professionals develop and execute tailored solar solutions.</Head>
        <div className="rows">{APPROACH.map(s=><article key={s.num}><h3>{s.title}</h3><p>{s.desc}</p></article>)}</div>
      </section>
      <section className="section tint">
        <Head title="End to end solar solutions">Our structured EPC process runs from initial feasibility study through to commissioning, handover, and long-term performance support.</Head>
        <EpcSteps/>
      </section>
      <section className="section">
        <div className="split">
          <div className="prose-col">
            <h2>Where the three disciplines meet</h2>
            <p>Engineering and procurement share project management. Engineering and construction share design build. Procurement and construction share project services. EPC brings all of it under one contract.</p>
          </div>
          <img src={`${IMG}epc1.png`} alt="Venn diagram of engineering, procurement and construction, with EPC at the centre" width="600" height="574" loading="lazy" style={{justifySelf:'center',background:'none',mixBlendMode:'multiply'}}/>
        </div>
      </section>
    </>
  )
}

/* ══ ETHICS ═══════════════════════════════════ */
export function Ethics(){
  return(
    <>
      <PageHero title="Ethics & Principles" subtitle="Our commitment to ethical business and responsible energy development." img={`${SITE}lake.webp`} breadcrumb="About Us → Ethics"/>
      <section className="section">
        <Head title="How we operate"/>
        <div className="rows">{ETHICS.map(v=><article key={v.title}><h3>{v.title}</h3><p>{v.desc}</p></article>)}</div>
      </section>
    </>
  )
}

/* ══ TEAM ═════════════════════════════════════ */
export function Team(){
  const members = [
    { name: 'Sachin kumar Koyalkar', role: 'Founder and Director', desc: 'Provides overall strategic direction and leads business growth and partnerships.' },
    { name: 'Ram C V', role: 'Director', desc: 'Oversees project delivery and stakeholder relationships across operations.' },
    { name: 'Kiran kumar T', role: 'Finance Head', desc: 'Responsible for financial planning, reporting and cashflow management.' },
    { name: 'Ramakrishna Polineni', role: 'Operations Head', desc: 'Leads site operations, construction delivery and field teams.' },
    { name: 'Mahesh K', role: 'Design Head', desc: 'Heads system design and engineering for PV and storage projects.' },
    { name: 'Satish K', role: 'Business Development', desc: 'Drives sales, partnerships and new market development.' },
    { name: 'Sai Prasad A', role: 'Compliance & Legal', desc: 'Manages legal, compliance and regulatory affairs.' },
    { name: 'Sai Surya A', role: 'Supply Chain', desc: 'Ensures timely procurement and supply chain optimisation.' },
    { name: 'Vamshik Rao', role: 'Chief Marketing Officer', desc: 'Leads branding, communications and demand-generation activities.' },
    { name: 'Shiva Venkat A', role: 'Strategy Consultant', desc: 'Advises on strategic initiatives and long-term planning.' },
    { name: 'Vijay kumar Reddy', role: 'Policy Consultant', desc: 'Provides policy guidance and regulatory engagement support.' },
    { name: 'Ravi Kumar', role: 'People Management', desc: 'Heads HR, talent acquisition and employee development.' },
  ]

  return(
    <>
      <PageHero title="Our Team" subtitle="Experienced professionals driving India's renewable energy transformation." img={`${SITE}blueprint.webp`} breadcrumb="About Us → Team"/>
      <section className="section">
        <Head title="The people behind the projects">The leadership team that designs, delivers and supports GreenChip projects across India.</Head>
        <ul className="people">
          {members.map(m=><li key={m.name}><h3>{m.name}</h3><p className="role">{m.role}</p><p>{m.desc}</p></li>)}
        </ul>
      </section>
    </>
  )
}
