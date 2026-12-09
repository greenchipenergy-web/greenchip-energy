// Route key: 'financing'
import PageHero from '../components/PageHero.jsx'
import { PageLink, Head, Figures } from '../components/ui.jsx'
import { IMG } from '../data/content.js'
import { Check } from 'lucide-react'

const SITE = `${IMG}site/`
const ROWS = [
                ['Upfront Investment', 'Partial (20–25%)', 'Only 5–10% deposit', '₹0'],
                ['Finance Available', '75–80% loan', '100% finance', 'N/A, we invest'],
                ['Interest Rate', '9.5%–10.5%', 'Fixed instalment', 'Pay per unit'],
                ['Tenure', '8–10 years', '5–7 years', '10–15 years PPA'],
                ['Plant Ownership', 'You own it', 'You own it after tenure', 'GreenChip owns it'],
                ['Maintenance', 'Your responsibility', 'Your responsibility', 'We handle everything'],
                ['40% Depreciation', 'Yes', 'Yes', 'No'],
                ['Collateral Required', 'No', 'No', 'Not applicable'],
                ['Best For', 'Capex-ready businesses', 'SMEs, growing companies', 'Any business size'],
              ]

export default function FinancingPage({ setPage }) {
  const models = [
    {
      title: 'CAPEX', sub: 'Capital Expenditure Model',
      badge: 'Own It',
      shortDesc: 'Ideal for clients who want to invest but need a loan from a financial institution. We provide Collateral free 75–80% loan with 9.5% to 10.5% rate of interest and 8–10 years tenure of loan.',
      fullDesc: 'If you choose the CAPEX model, you invest in the setting up and installation cost of the solar plant and are responsible for its operation and maintenance. The energy produced is for your own use and is now completely free of cost! This is a lucrative model for high and long-term savings. You can claim a 40% accelerated depreciation from the plant as you are its owner.',
      highlights: ['75–80% collateral-free loan', '9.5%–10.5% rate of interest', '8–10 years loan tenure', '40% accelerated depreciation', 'Own and operate the plant', 'Energy is free of cost after payback'],
      ideal: 'Businesses & industries looking for long-term savings with maximum ROI',
    },
    {
      title: 'Leasing / Deferred Payment', sub: 'Easy Entry Model',
      badge: 'Low Entry',
      shortDesc: 'Clients who do not want to invest upfront. We provide Collateral free 100% finance with just 5–10% deposit with fixed monthly instalment for a duration of 5–7 Years.',
      fullDesc: 'The Leasing / Deferred Payment model is perfect for businesses that want to go solar without a large upfront capital outlay. Pay a small deposit of 5–10%, and we handle the rest, making solar adoption simple and affordable for SMEs and growing companies with predictable monthly payments.',
      highlights: ['100% collateral-free finance', 'Only 5–10% deposit required', '5–7 year fixed tenure', 'Fixed monthly instalments', 'No large upfront investment', 'Ideal for SMEs & growing businesses'],
      ideal: 'SMEs and companies that prefer predictable monthly payments over large upfront costs',
    },
    {
      title: 'OPEX / PPA / RESCO', sub: 'Zero Investment Model',
      badge: 'Zero Capex',
      shortDesc: 'Client wants OPEX/PPA/RESCO model. We provide this model with a Private Power Purchasing Agreement (PPPA) at a PPA rate for a duration of 10–15 years.',
      fullDesc: 'If you decide to opt for our OPEX model, you can install a solar power plant at your rooftop by signing a Private Power Purchasing Agreement (PPPA) with us. You enjoy the benefits of solar power without bearing any additional costs. Pay for the units you consume (pay-per-use) without worrying about maintenance and warranty: we take care of it for you.',
      highlights: ['Zero upfront investment required', 'Pay only for units consumed', 'PPA rate for 10–15 year duration', 'We own, operate & maintain plant', 'No maintenance or warranty worries', 'Immediate savings from day one'],
      ideal: 'Any business wanting solar benefits with zero capital investment or operational responsibility',
    },
  ]

  const criteria = [
    'Both rooftop and ground mounted within or outside the premises',
    'Profit making companies',
    'Solar Plant Size from 100 kW to (No upper limit)',
    'Clients across India',
  ]

  const ticks = items => <ul className="ticks one">{items.map(t => <li key={t}><Check size={20} aria-hidden="true"/>{t}</li>)}</ul>

  return (
    <>
      <PageHero title="Financing Models" subtitle="CAPEX, leasing, deferred payment, OPEX, PPA and RESCO options for going solar." img={`${SITE}roofcity.webp`} breadcrumb="Services → Financing Models"/>

      <section className="section">
        <Figures className="small" items={[['₹1L–₹100L', 'Unsecured loan range'], ['Up to 80%', 'Of total project cost'], ['Solar loans', 'Top-up on existing Solar Loans (T&C)'], ['10–14 days', 'Loan approval timeline']]}/>
      </section>

      <section className="section flush">
        <div className="split">
          <div className="prose-col">
            <h2>Going solar has never been this easy and affordable</h2>
            <p>Attractive Financing Schemes for Our Rooftop Customers. Take the right step into the world of Solar Power Solutions with our hassle-free and easy financing schemes for both Residential Customers as well as SMEs and C&amp;Is. Solar Power means guaranteed savings on your electricity bills and more money to power your business needs.</p>
            <p>Depending on whether you are an individual or a business, GreenChip connects you with its partner organisations for providing unsecured loans starting from ₹1 Lakh up to ₹100 Lakhs. Financing is typically available for up to 80% of the project cost. Solar loans (including top-up on existing home loans) are also available subject to T&amp;C.</p>
            <p>Loan approval process may take between 10–14 days depending upon the KYC process and the solution chosen.</p>
            <div className="actions">
              <PageLink to="contact" setPage={setPage} className="btn-primary">Apply now</PageLink>
              <PageLink to="calculator" setPage={setPage} className="btn-outline">Calculate savings</PageLink>
            </div>
          </div>
          <div className="photo"><img src={`${SITE}roofteal.webp`} alt="Solar panels either side of a walkway on a long metal roof" loading="lazy"/></div>
        </div>
      </section>

      <section className="section tint">
        <Head title="Three models, one goal: making solar accessible"/>
        <div className="fin">
          {models.map(m => (
            <article key={m.title}>
              <header><h3>{m.title}</h3><p>{m.sub}</p></header>
              <div className="prose-col">
                <p><strong>{m.shortDesc}</strong></p>
                <p>{m.fullDesc}</p>
                <p><strong>Ideal for:</strong> {m.ideal}</p>
              </div>
              {ticks(m.highlights)}
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <Head title="Compare all financing models"/>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Financing model comparison">
          <table className="compare">
            <thead><tr>{['Feature', 'CAPEX', 'Leasing / Deferred', 'OPEX / PPA / RESCO'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{ROWS.map(([h, ...cells]) => <tr key={h}><th scope="row">{h}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="section tint">
        <div className="split">
          <div className="photo"><img src={`${SITE}ground.webp`} alt="Dense ground-mounted solar array on red earth" loading="lazy"/></div>
          <div className="prose-col">
            <h2>Who can apply for solar financing?</h2>
            <p>We work with a wide range of clients across India. Here are the types of projects and companies we look for when offering our financing solutions:</p>
            {ticks(criteria)}
          </div>
        </div>
      </section>

      <section className="section field">
        <Head title="Not sure which model is right for you?" side={<div className="actions">
          <PageLink to="contact" setPage={setPage} className="btn-white">Talk to an expert</PageLink>
          <PageLink to="calculator" setPage={setPage} className="btn-ghost">Calculate ROI</PageLink>
        </div>}/>
        <p className="lead">Talk to our solar financing experts and we'll help you pick the best option.</p>
      </section>
    </>
  )
}
