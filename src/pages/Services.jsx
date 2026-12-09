import{IMG}from'../data/content.js'
import PageHero from'../components/PageHero.jsx'
import{PageLink,Head,EpcSteps}from'../components/ui.jsx'
import{Check}from'lucide-react'

const SITE=`${IMG}site/`
const Ticks=({items,one=true})=><ul className={`ticks${one?' one':''}`}>{items.map(t=><li key={t}><Check size={20} aria-hidden="true"/>{t}</li>)}</ul>

/* ══ SERVICES ═════════════════════════════════ */
export function Services({setPage}){
  const models=[
    {title:'CAPEX',desc:'Ideal for clients who want to invest and own their solar asset. We arrange the loan, and you claim the accelerated depreciation benefit.',items:['75–80% collateral-free loan','9.5–10.5% interest rate','8–10 year loan tenure','40% accelerated depreciation']},
    {title:'Leasing / Deferred',desc:'No large upfront investment required. Suitable for SMEs and growing businesses.',items:['100% collateral-free finance','Only 5–10% deposit required','5–7 year tenure','Fixed monthly instalments']},
    {title:'OPEX / PPA / RESCO',desc:'Install solar at your rooftop with zero upfront investment via a private Power Purchase Agreement.',items:['Zero upfront investment','Pay per unit consumed only','10–15 year PPA rate lock','We own, operate & maintain']},
  ]
  const epc=[
    ['Single point of contact','Streamlines communication and decision-making to reduce delays and improve project efficiency.'],
    ['Full accountability','Responsible for design, procurement, and construction, meeting deadlines and budget.'],
    ['Cost savings','Strong supplier relationships for bulk discounts on panels, inverters, and BOS components.'],
    ['Reduced risk','Project risks transferred to the EPC contractor, who manages design errors and delays.'],
    ['Quality assurance','Compliance with IEC, BIS, and MNRE standards for high-quality outcomes.'],
  ]
  return(
    <>
      <PageHero title="Our Services" subtitle="End-to-end solar services from engineering to ongoing asset management." img={`${SITE}substation.webp`} breadcrumb="What We Do → Services"/>
      <section className="section"><EpcSteps/></section>

      <section className="section tint">
        <div className="split top">
          <div className="prose-col">
            <h2>Engineering, Procurement &amp; Construction</h2>
            <p>The EPC contracting model offers several benefits for project owners. With a single point of contact for the entire project, we streamline communication, reduce delays, and improve overall project efficiency.</p>
            <p>Our EPC model covers feasibility study, detailed engineering design, statutory approvals, equipment procurement, civil works, electrical installation, grid connection, testing, commissioning, and hand-over with performance guarantees.</p>
            <div className="actions"><PageLink to="epc" setPage={setPage} className="btn-primary">EPC in detail</PageLink></div>
          </div>
          <dl className="prose-col contact-list">{epc.map(([t,d])=><div key={t}><dd>{t}</dd><dt>{d}</dt></div>)}</dl>
        </div>
      </section>

      <section className="section">
        <Head title="Financing models">Unsecured loans from ₹1 Lakh up to ₹100 Lakhs through partner organisations, financing up to 80% of project cost with flexible repayment schedules.</Head>
        <div className="models">{models.map(m=><div key={m.title}><h3>{m.title}</h3><p>{m.desc}</p><Ticks items={m.items}/></div>)}</div>
        <div className="head" style={{margin:'var(--space-2xl) 0 0'}}>
          <div style={{gridColumn:'1/-1'}} className="prose-col">
            <p><strong>Projects we look for:</strong> both rooftop and ground mounted, profit making companies, solar plant size 100 kW and above, clients across India.</p>
            <div className="actions"><PageLink to="financing" setPage={setPage} className="btn-primary">Compare financing models</PageLink></div>
          </div>
        </div>
      </section>

      <section className="section tint">
        <div className="split">
          <div className="photo"><img src={`${SITE}roofwide.webp`} alt="Wide industrial roof covered in solar panels under a cloudy sky" loading="lazy"/></div>
          <div className="prose-col">
            <h2>Asset management</h2>
            <p>At GreenChip, we specialise in solar asset management, providing comprehensive solutions that maximise performance and returns on your solar investments throughout the system's 25+ year lifetime.</p>
            <p>Our expert team monitors and manages your solar assets 24/7, to protect your ROI.</p>
            <Ticks one={false} items={['24/7 remote monitoring','Preventive maintenance','Performance analytics','Inverter optimisation','Fault diagnostics','Financial reporting']}/>
            <div className="actions"><PageLink to="assetmanagement" setPage={setPage} className="btn-primary">How asset management works</PageLink></div>
          </div>
        </div>
      </section>
    </>
  )
}

/* ══ EPC DETAIL ═══════════════════════════════ */
export function EPC(){
  const pts=[
    {t:'Single Point of Contact',d:'With EPC, there is a single point of contact for the entire project, which helps to streamline communication and decision-making. This can help to reduce delays and improve overall project efficiency.'},
    {t:'Accountability',d:'The EPC contractor is responsible for the entire project, from design and engineering to procurement and construction. They are accountable for meeting project deadlines, staying within budget, and ensuring the project meets all specifications.'},
    {t:'Cost Savings',d:'EPC contractors often have strong relationships with suppliers and can negotiate bulk discounts on materials and equipment. This can help to lower project costs and maximise value for the project owner.'},
    {t:'Reduced Risk',d:'With an EPC contract, the project owner transfers the risk of the project to the EPC contractor. The contractor is responsible for managing any risks associated with the project, such as design errors or construction delays.'},
    {t:'Quality Assurance',d:'EPC contractors ensure project compliance with standards and regulations, ensuring high-quality outcomes that meet requirements. This model minimises risks, enhances efficiency, and maximises value for project owners and stakeholders.'},
  ]
  return(
    <>
      <PageHero title="EPC Services" subtitle="Engineering, Procurement & Construction: complete project delivery from design to commissioning." img={`${SITE}rig.webp`} breadcrumb="Services → EPC"/>
      <section className="section"><EpcSteps/></section>
      <section className="section tint">
        <div className="split">
          <div className="prose-col">
            <h2>Complete project delivery</h2>
            <p>The EPC (Engineering, Procurement, and Construction) contracting model offers several benefits: streamlined communication, single accountability, cost savings through bulk procurement, risk transfer, and quality assurance throughout the entire project lifecycle.</p>
            <p>GreenChip is a specialist EPC contractor for solar PV, wind, hybrid, and energy storage projects. We take full responsibility for project delivery, allowing you to focus on your core business while we handle every aspect of your renewable energy project.</p>
          </div>
          <div className="photo"><img src={`${SITE}roofinstall.webp`} alt="Installers in safety vests laying solar panels on mounting rails across a factory roof" loading="lazy"/></div>
        </div>
      </section>
      <section className="section">
        <Head title="Why choose EPC?"/>
        <div className="rows">{pts.map(p=><article key={p.t}><h3>{p.t}</h3><p>{p.d}</p></article>)}</div>
      </section>
    </>
  )
}
