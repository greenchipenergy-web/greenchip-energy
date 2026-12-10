import{useState,useEffect,useMemo,useRef}from'react'
import{useReveal,useGlide}from'../hooks/index.js'
import{IMG,JOBS,LATEST_GALLERY}from'../data/content.js'
import PageHero from'../components/PageHero.jsx'
import{PageLink,Head,OfficeMap,Num}from'../components/ui.jsx'
import{estimate,inr,draft,lifetime,ESC,DEG}from'../data/solar.js'
import LifeChart from'../components/LifeChart.jsx'
import{BLOGS}from'../data/blogs.js'
import{Check,ArrowRight,ArrowLeft,X,Sun,FlaskConical,Microscope,Truck,Settings,Factory,Briefcase,Building2,Landmark,Globe2,Wrench,Phone,Send,Loader2,Play,Plus}from'lucide-react'

/* ══ INITIATIVES ══════════════════════════════ */

const IMG_BASE = IMG

const GALLERY_FOLDER_LABELS = {
  carport:'Solar Carport',
  Enargystorage:'Energy Storage',
  bio_CNG:'Bio-CNG',
  floting:'Floating Solar',
  ground:'Ground Mounted',
  rooftop:'Rooftop Solar',
  transformer:'Substation',
  wind:'Wind Turbine',
}

/* ─── Shared section wrapper ─────────────────── */
const Sec = ({ children, bg = 'var(--color-paper)' }) => (
  <section className="section" style={{ background: bg }}>
    {children}
  </section>
)

/* ─── Section heading helper ─────────────────── */
const SHead = ({ title, sub }) => (
  <div className="stack" style={{ marginBottom: 'var(--space-xl)' }}>
    <h2>{title}</h2>
    {sub && <p className="lead" style={{ color: 'var(--color-ink-2)' }}>{sub}</p>}
  </div>
)

/* ─── Body text helper ───────────────────────── */
const Body = ({ children, style }) => (
  <p style={{ color: 'var(--color-ink-2)', lineHeight:1.6, fontSize: 16, marginBottom: 18, ...style }}>{children}</p>
)

/* ─── Sub-section heading ────────────────────── */
const H3 = ({ children }) => (
  <h3 style={{ fontWeight:600, fontSize: 19, color: 'var(--color-ink)', marginBottom: 12, marginTop: 32 }}>{children}</h3>
)

/* ─── Bullet list ────────────────────────────── */
const BList = ({ items }) => (
  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 18 }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>
        <ArrowRight size={15} strokeWidth={2.25} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: 2 }}/>
        {item}
      </li>
    ))}
  </ul>
)

/* ─── Numbered list ──────────────────────────── */
const NList = ({ items }) => (
  <ol style={{ paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 18, listStyle: 'none' }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>
        <span style={{ color: 'var(--color-accent)', fontWeight:600, flexShrink: 0, minWidth: 22, }}>{i + 1}.</span>
        {item}
      </li>
    ))}
  </ol>
)

/* ─── Info card ──────────────────────────────── */
const InfoCard = ({ icon:Icon, title, items, col = 'var(--color-accent)', bg = 'var(--color-paper-2)', border = 'var(--color-rule)' }) => (
  <div className="o-card" style={{ background: bg, border: `1px solid ${border}`, borderRadius: 'var(--r-lg)', padding: '30px 26px' }}>
    <div style={{ width:48,height:48,borderRadius:'var(--radius-card)',background:'var(--color-paper)',border:`1px solid ${border}`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom: 12 }}><Icon size={22} strokeWidth={1.75} color={col}/></div>
    <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 14 }}>{title}</h4>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <Check size={15} strokeWidth={2.5} color={col} style={{ flexShrink: 0, marginTop:1 }}/>
          <span style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{it}</span>
        </div>
      ))}
    </div>
  </div>
)

/* ══════════════════════════════════════════════════════════════
   NEW INITIATIVES LISTING PAGE
   Route: 'initiatives'
══════════════════════════════════════════════════════════════ */
export function Initiatives({ setPage }) {
  const cards = [
    { img: 'greenhyd1.png', title: 'Hydrogen Electrolyser', status: 'Coming soon', page: 'ni_hydrogen',
      desc: 'Green hydrogen is widely considered to be the future of clean energy production. GreenChip is pioneering electrolyser technology using renewable electricity to produce clean, carbon-free hydrogen fuel.' },
    { img: 'site/biocng.webp', title: 'CBG (Bio-CNG) Production Plant', status: 'Active initiative', page: 'ni_cbg',
      desc: 'We specialise in setting up CBG (Bio-CNG) manufacturing plants across India using cutting-edge biomethanation technology.' },
  ]
  return (
    <>
      <PageHero title="New Initiatives" subtitle="Pioneering the next frontier of clean energy technology: hydrogen and bio-energy." breadcrumb="What We Do → New Initiatives"/>
      <section className="section">
        <div className="pic-grid two">
          {cards.map(c => (
            <PageLink key={c.page} to={c.page} setPage={setPage} className="pic-card wide">
              <div className="photo"><img src={`${IMG_BASE}${c.img}`} alt=""/></div>
              <p className="meta">{c.status}</p>
              <h2>{c.title}</h2>
              <p>{c.desc}</p>
            </PageLink>
          ))}
        </div>
      </section>
    </>
  )
}

/* ══════════════════════════════════════════════════════════════
   HYDROGEN ELECTROLYSER DETAIL PAGE  (ni-es.html)
   Route: 'ni_hydrogen'
══════════════════════════════════════════════════════════════ */
export function HydrogenPage({ setPage }) {
  const [r1, v1] = useReveal()
  const [r2, v2] = useReveal()
  const [r3, v3] = useReveal()

  const keyPoints = [
    'A hydrogen electrolyser splits water molecules (H₂O) into hydrogen (H₂) and oxygen (O₂) gas using electricity through electrolysis.',
    'Hydrogen electrolysers can be powered by various sources, including renewable energy such as wind and solar power.',
    'Electrolysis powered by renewables produces clean and sustainable hydrogen with zero carbon emissions.',
    'Hydrogen electrolysers find applications in energy storage, transportation, and industrial processes.',
    'Hydrogen produced can be used as a fuel source for hydrogen fuel cell vehicles.',
    'Industrial processes like ammonia production can utilise hydrogen as a feedstock.',
  ]

  const processSteps = [
    { icon: Sun, title: 'Renewable Energy as Input', desc: 'Green hydrogen is produced using clean energy from renewable sources like solar and wind, ensuring zero carbon emissions.' },
    { icon: FlaskConical, title: 'Electrolysis — Splitting H₂O', desc: 'Through electrolysis, water is split into hydrogen and oxygen using electricity, generating pure hydrogen without harmful byproducts.' },
    { icon: Microscope, title: 'Separating & Capturing H₂', desc: 'The hydrogen produced is carefully separated and captured, ready for use in various applications from energy storage to industrial processes.' },
    { icon: Truck, title: 'Storage & Distribution', desc: 'Once produced, green hydrogen is safely stored and distributed to industries, ensuring a reliable supply of clean energy.' },
  ]

  const deliveryModels = [
    { icon: Settings, title: 'EPC — Engineering, Procurement & Construction', desc: 'GreenChip delivers end-to-end EPC solutions for green hydrogen projects, from design to commissioning. With a focus on innovation and efficiency, we ensure seamless project execution tailored to your specific energy needs, enabling a smooth transition to clean hydrogen.' },
    { icon: Factory, title: 'BOO — Build Own Operate', desc: "Through our BOO model, GreenChip takes full responsibility for green hydrogen plants, from development to operation. We invest, build, and manage these facilities, allowing businesses to access clean hydrogen without the complexities of ownership, ensuring long-term reliability and sustainability." },
  ]

  return (
    <div style={{ background: 'var(--color-paper)' }}>
      <PageHero
        title="Hydrogen Electrolyser"
        subtitle="The Green Hydrogen Promise: National Green Hydrogen Mission"
        img={`${IMG_BASE}site/initiatives.webp`}
        breadcrumb="New Initiatives → Hydrogen Electrolyser"
      />

      {/* Intro */}
      <Sec bg="var(--color-paper)">
        <div className="g2" style={{ alignItems: 'center' }}>
          <div className="rev-l" style={{ opacity: v1 ? 1 : 0, transform: v1 ? 'translateX(0)' : 'translateX(-36px)', transition: 'all .8s ease' }} ref={r1}>
                        <h2 style={{ fontWeight:600, fontSize:'var(--text-section)', color: 'var(--color-ink)', lineHeight: 1.15, marginBottom: 22 }}>
              Green Hydrogen:<br />The Future of Clean Energy
            </h2>
            <Body>
              Green hydrogen is widely considered to be the future of clean energy production, and many companies are now investing in this emerging technology. With the global push towards decarbonization, the demand for green hydrogen is expected to rise significantly in the coming years.
            </Body>
            <Body>
              Electrolysis technology is of great importance for the green transformation of our energy system. It is indispensable for converting electricity into hydrogen, which can be converted into other forms of CO₂-neutral fuels. The processes are also known as Power-to-X.
            </Body>
            <Body>
              The CO₂-neutral fuels can be used for industries and other areas that are difficult to electrify, such as heavy transport. In this way, we can get ships over the sea and planes on the wings with far less climate impact than we do today.
            </Body>
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button className="btn-primary" onClick={() => setPage('contact')}>Get in Touch</button>
              <button className="btn-outline" onClick={() => setPage('initiatives')}><ArrowLeft size={14} strokeWidth={2.25}/>Back</button>
            </div>
          </div>

          {/* Images */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="media-zoom" style={{ borderRadius: 'var(--r-xl)', overflow: 'hidden', }}>
              <img loading="lazy" src={`${IMG_BASE}greenhyd1.png`} alt="Hydrogen Electrolyser" style={{ width: '100%', height: 260, objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </Sec>

      {/* Key Points */}
      <Sec bg="var(--color-paper-2)">
        <SHead badge="How It Works" title="Hydrogen Electrolyser: Key Facts" center />
        <div ref={r2} className="rg-2" style={{ gap: 16 }}>
          {keyPoints.map((pt, i) => (
            <div
              key={i}
              style={{
                background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--r-md)', padding: '22px 24px',
                display: 'flex', alignItems: 'flex-start', gap: 13,
                opacity: v2 ? 1 : 0, transform: v2 ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity .55s ease ${i * .08}s, transform .55s cubic-bezier(.16,1,.3,1) ${i * .08}s, box-shadow .35s ease, border-color .35s ease`,
              }}
              className="o-chip"
            >
              <div style={{ width: 30, height: 30, borderRadius:'var(--radius-control)', background: 'var(--color-paper-2)', border: '1px solid var(--color-rule)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}><Check size={14} strokeWidth={2.5} color="var(--color-accent)"/></div>
              <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{pt}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* NGHM */}
      <Sec bg="var(--color-paper)">
        <div style={{ background: 'var(--color-paper-2)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-card)', padding: 'clamp(16px,4vw,48px)', marginBottom: 56 }}>
                    <h3 style={{ fontWeight:600, fontSize: 'clamp(1.4rem,2.5vw,1.9rem)', color: 'var(--color-ink)', marginBottom: 16 }}>
            National Green Hydrogen Mission (NGHM)
          </h3>
          <Body>
            On Jan 4, 2022, the Indian Union Government approved a total outlay of <strong style={{ color: 'var(--color-ink)' }}>INR 19,744 crore</strong> for NGHM, to realize its ambition of making India the Global Hub for production, usage and export of green hydrogen and its derivatives.
          </Body>
          <Body>
            The Government has targeted to produce at least <strong style={{ color: 'var(--color-ink)' }}>5 MMT (Million Metric Tonnes)</strong> of green hydrogen annually by 2030, which would require 60–100 GW electrolyser capacity and 125 GW renewable energy capacity. This initiative is expected to reduce carbon dioxide emissions by 50 MMT per year.
          </Body>

          <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-card)', padding: 'clamp(16px,3vw,28px)', marginTop: 24 }}>
            <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 12 }}>
              Strategic Interventions for Green Hydrogen Transition (SIGHT)
            </h4>
            <Body style={{ marginBottom: 10 }}>
              SIGHT is the key mission strategy of NGHM, comprising a comprehensive incentive programme with a total outlay of <strong style={{ color: 'var(--color-ink)' }}>INR 17,490 crore</strong>:
            </Body>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap: 14 }}>
              {[
                ['INR 4,440 Cr', 'Domestic manufacturing of electrolysers'],
                ['INR 13,050 Cr', 'Green hydrogen production incentives'],
                ['5 MMT/year', 'Target annual green hydrogen output by 2030'],
                ['60–100 GW', 'Required electrolyser capacity'],
              ].map(([n, l]) => (
                <div key={n} className="o-chip" style={{ background: 'var(--color-paper-2)', borderRadius: 'var(--r-sm)', padding: '15px 17px', border: '1px solid var(--color-paper-3)' }}>
                  <div style={{ fontWeight:600, color: 'var(--color-accent)', fontSize: 16 }}>{n}</div>
                  <div style={{ color: 'var(--color-ink-2)', fontSize: 16, marginTop: 3 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Process steps */}
        <SHead badge="Production Process" title="How Green Hydrogen is Produced" center />
        <div className="rg-4" style={{ gap: 18, marginBottom: 56 }}>
          {processSteps.map((s, i) => (
            <div key={i} className="card o-step" style={{ padding: '30px 20px', textAlign: 'center' }}>
              <div className="o-step-icon" style={{ display:'flex', justifyContent:'center', marginBottom: 14 }}><s.icon size={32} strokeWidth={1.75} color="var(--color-accent)"/></div>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight:600, margin: '0 auto 14px', }}>{i + 1}</div>
              <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 10, lineHeight: 1.3 }}>{s.title}</h4>
              <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>

        {/* What is green hydrogen */}
        <div ref={r3} className="g2" style={{ alignItems: 'center', marginBottom: 56 }}>
          <div style={{ opacity: v3 ? 1 : 0, transform: v3 ? 'translateX(0)' : 'translateX(-30px)', transition: 'all .8s ease' }}>
                        <h3 style={{ fontWeight:600, fontSize: 'clamp(1.5rem,2.5vw,2rem)', color: 'var(--color-ink)', marginBottom: 16 }}>What is Green Hydrogen?</h3>
            <Body>
              Green hydrogen is a powerful and sustainable energy source that is revolutionizing the way we think about fuel and energy production. Unlike traditional hydrogen, which is produced using fossil fuels, green hydrogen is created through a process called electrolysis, where water is split into hydrogen and oxygen using electricity generated from renewable energy sources like wind, solar, or hydropower.
            </Body>
            <Body>
              This results in <strong style={{ color: 'var(--color-ink)' }}>zero carbon emissions</strong>, making green hydrogen a key player in the global transition to a low-carbon economy.
            </Body>
          </div>
          <div className="media-zoom" style={{ borderRadius: 'var(--r-xl)', overflow: 'hidden', opacity: v3 ? 1 : 0, transform: v3 ? 'translateX(0)' : 'translateX(30px)', transition: 'opacity .8s ease .2s, transform .8s cubic-bezier(.16,1,.3,1) .2s' }}>
            <img loading="lazy" src={`${IMG_BASE}greenhyd1.png`} alt="Green Hydrogen" style={{ width: '100%', height: 400, objectFit: 'cover' }} />
          </div>
        </div>

        {/* Delivery models */}
        <SHead badge="GreenChip Delivery Models" title="State-of-the-Art Green Hydrogen Production" center />
        <div className="rg-2" style={{ gap: 22 }}>
          {deliveryModels.map((m, i) => (
            <div key={i} className="card-flat o-card" style={{ padding: '34px 30px', display: 'flex', gap: 18, alignItems: 'flex-start' }}>
              <div style={{ width: 52, height: 52, borderRadius:'var(--radius-card)', background: 'var(--color-paper-2)', border: '1px solid var(--color-rule)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><m.icon size={24} strokeWidth={1.75} color="var(--color-accent)"/></div>
              <div>
                <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 10 }}>{m.title}</h4>
                <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Sec>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   CBG / BIO-CNG DETAIL PAGE  (ni-cng.html)
   Route: 'ni_cbg'
══════════════════════════════════════════════════════════════ */
export function CBGPage({ setPage }) {
  const [r1, v1] = useReveal()
  const [r2, v2] = useReveal()
  const [r3, v3] = useReveal()

  const fiveAreas = [
    { num: '01', title: 'Reception Area (Feeding)', desc: 'Used for loading and unloading of raw materials arrived for preparation of anaerobic digestion. Different biomass has different fermentation processes. Pre-treatments accelerate fermentation and enhance production.' },
    { num: '02', title: 'Digester Area (Fermentation Tank / CSTR)', desc: 'A waterproof airtight container with a means of entry for biomass. The digester contains all the waste to be transformed into energy. Agitators shift the biomass periodically to enable gases and prevent formation of layers.' },
    { num: '03', title: 'Purification Area (PSA)', desc: 'The gas holder is an airproof container aimed to collect various gases during the fermentation process. A gas purification system (PSA) purifies the biogas to CBG via a gas outlet from the digester.' },
    { num: '04', title: 'Filling Area (Compression & Cascading)', desc: 'The final good in the form of gas shifts to the filling area. Here, the compressed biogas is filled into cascades — cylinders into which gaseous fuel is secured and ready to be sent to pumps.' },
    { num: '05', title: 'Bio Fertiliser Organisation Area', desc: 'Waste produced by the plant transforms into slurry (liquid fertilizer) and organic manure (solid fertilizer). GreenChip buys back all final goods produced by the plant, providing additional revenue.' },
  ]

  const investorBenefits = ['Lifetime business for the generation', 'Lifetime return on sales', 'Increasing demand for renewable energy', 'Low risk with consistent earning and business growth']
  const companySupport = ['100% Production Buyback', 'World-class training for seamless operations', 'Collateral-free loan assistance up to Rs. 2 Crore', 'State-of-the-art plant & machinery with robust supply chain']
  const govtSupport = [
    'Income tax holiday for five years',
    'GST benefit on Compressed Biogas Manufacturing Plant',
    'Subsidised rate of interest on the loan',
    'Waiver on land conversion charges',
    'Waste to Energy Program (Ministry of New and Renewable Energy)',
    'National Policy on Biofuels (Ministry of Petroleum and Natural Gas)',
    'Biogas Scheme (Ministry of New and Renewable Energy)',
    'SATAT initiative — set up CBG plants and supply CBG to encourage entrepreneurs',
  ]

  const impacts = [
    'Bio-slurry replaces expensive chemical fertilisers, reducing production costs for small farmers',
    'Improves soil fertility, increases productivity and reduces vulnerability to droughts',
    'Facilitates growing vegetables near homes, improving food nutrition and diet',
    'Reduction of natural gas imports across India',
    'Reduction of GHG emissions and carbon footprint',
    'Reduction in the burning of agriculture residues',
    'Remunerative income to farmers',
    'Employment generation and entrepreneurship opportunities',
    'Effective waste management and circular economy',
  ]

  return (
    <div style={{ background: 'var(--color-paper)' }}>
      <PageHero
        title="CBG (Bio-CNG) Production Plant"
        subtitle="Your partner in sustainable bio-energy solutions, setting up CBG manufacturing plants across India."
        img={`${IMG_BASE}site/biocng.webp`}
        breadcrumb="New Initiatives → CBG Production Plant"
      />

      {/* Intro */}
      <Sec bg="var(--color-paper)">
        <div className="g2" style={{ alignItems: 'center' }} ref={r1}>
          <div style={{ opacity: v1 ? 1 : 0, transform: v1 ? 'translateX(0)' : 'translateX(-30px)', transition: 'all .8s ease' }}>
                        <h2 style={{ fontWeight:600, fontSize:'var(--text-section)', color: 'var(--color-ink)', lineHeight: 1.15, marginBottom: 22 }}>
              CBG (Bio-CNG)<br />Production Plants
            </h2>
            <Body>
              Welcome to GreenChip, your partner in sustainable energy solutions! We are a leading EPC (Engineering, Procurement, and Construction) company specializing in setting up CBG (Bio-CNG) manufacturing plants across India. With our cutting-edge technology and comprehensive assistance, we are committed to helping entrepreneurs establish their own CBG manufacturing plants, contributing to India's green energy revolution.
            </Body>
            <Body>
              CBG, also known as Bio-CNG, is a promising green fuel produced from organic waste — such as agricultural residues, food waste, and animal manure — through a process called biomethanation. It is a clean, renewable, and carbon-neutral fuel used for transportation, cooking, and electricity generation.
            </Body>
            <Body>
              Our team of experienced professionals at GreenChip provides end-to-end solutions — from project conceptualization and feasibility studies to design, engineering, procurement, construction, and commissioning.
            </Body>
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button className="btn-primary" onClick={() => setPage('contact')}>Partner With Us</button>
              <button className="btn-outline" onClick={() => setPage('initiatives')}><ArrowLeft size={14} strokeWidth={2.25}/>Back</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, opacity: v1 ? 1 : 0, transform: v1 ? 'translateX(0)' : 'translateX(30px)', transition: 'all .8s ease .2s' }}>
            <div className="media-zoom" style={{ borderRadius: 'var(--r-xl)', overflow: 'hidden', }}>
              <img loading="lazy" src={`${IMG_BASE}Latest_Solar_Projects/bio_CNG/bio_CNG2.jpeg`} alt="CBG Plant" style={{ width: '100%', height: 250, objectFit: 'cover' }} />
            </div>
            <div className="media-zoom" style={{ borderRadius: 'var(--r-xl)', overflow: 'hidden', }}>
              <img loading="lazy" src={`${IMG_BASE}Latest_Solar_Projects/bio_CNG/bio_CNG5.jpeg`} alt="Bio CNG" style={{ width: '100%', height: 180, objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </Sec>

      {/* What is a CBG Plant */}
      <Sec bg="var(--color-paper-2)">
        <SHead badge="Understanding CBG" title="What is a Compressed Biogas Plant?" center />
        <div style={{ maxWidth: 860 }}>
          <Body>
            A Compressed Biogas Plant, also known as a CBG Plant, is a facility that produces clean and renewable energy from organic waste. The process involves converting biodegradable waste — such as food and agricultural waste, animal manure, and sewage — into biogas through anaerobic digestion. The biogas produced is then compressed and purified to remove impurities, resulting in high-quality Compressed Biogas (CBG).
          </Body>
          <Body>
            CBG is a versatile fuel that can be used for cooking, heating, transportation, and power generation. It is a clean and sustainable alternative to fossil fuels and can significantly reduce carbon emissions, air pollution, and dependency on imported fuels.
          </Body>
        </div>

        {/* Circular process images */}
        <div className="rg-3" style={{ gap: 18, marginTop: 36 }}>
          {[['Latest_Solar_Projects/bio_CNG/bio_CNG2.jpeg', 'CBG Plant Setup'], ['Latest_Solar_Projects/bio_CNG/bio_CNG3.jpeg', 'Biogas Process'], ['Latest_Solar_Projects/bio_CNG/bio_CNG4.jpeg', 'Bio Fertilizer']].map(([img, label]) => (
            <div key={label} className="media-zoom o-card" style={{ borderRadius: 'var(--r-lg)', overflow: 'hidden', border: '1px solid var(--color-rule)' }}>
              <img loading="lazy" src={`${IMG_BASE}${img}`} alt={label} style={{ width: '100%', height: 220, objectFit: 'cover' }} />
              <div style={{ background: 'var(--color-paper)', padding: '12px 16px', borderTop: '1px solid var(--color-rule)' }}>
                <div style={{ color: 'var(--color-accent)', fontSize: 16, fontWeight: 600, textAlign: 'center' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>
      </Sec>

      {/* Five Areas */}
      <Sec bg="var(--color-paper)">
        <SHead badge="Plant Architecture" title="Five Areas of a Compressed Biogas Plant" center sub="A biogas plant has five major areas that make the biogas production process possible." />
        <div ref={r2} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {fiveAreas.map((a, i) => (
            <div
              key={i}
              style={{
                display: 'grid', gridTemplateColumns: '64px 1fr', gap: 22, alignItems: 'flex-start', padding: '28px 30px',
                opacity: v2 ? 1 : 0, transform: v2 ? 'translateX(0)' : 'translateX(-24px)',
                transition: `opacity .6s ease ${i * .1}s, transform .6s cubic-bezier(.16,1,.3,1) ${i * .1}s, box-shadow .35s ease, border-color .35s ease`,
              }}
              className="card-flat o-card"
            >
              <div className="o-num" style={{ width: 54, height: 54, borderRadius:'var(--radius-card)', background: 'var(--color-field)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight:600, color: 'var(--color-paper)', fontSize: 16, flexShrink: 0, }}>{a.num}</div>
              <div>
                <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 17, marginBottom: 8 }}>{a.title}</h4>
                <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Sec>

      {/* Benefits + Support */}
      <Sec bg="var(--color-paper)">
        <SHead badge="Why Partner With GreenChip" title="CBG Manufacturing: Benefits & Support" center />
        <div ref={r3} className="rg-3" style={{ gap: 22 }}>
          <InfoCard
            icon={Briefcase}
            title="Investor Benefits"
            items={investorBenefits}
            bg="var(--color-paper-2)"
            border="var(--color-rule)"
          />
          <InfoCard
            icon={Building2}
            title="GreenChip Company Support"
            items={companySupport}
            bg="var(--color-paper-3)"
            border="var(--color-rule)"
            col="var(--color-accent)"
          />
          <InfoCard
            icon={Landmark}
            title="Government Support"
            items={govtSupport}
            bg="var(--color-paper-2)"
            border="var(--color-rule)"
          />
        </div>

        {/* Impacts */}
        <div style={{ marginTop: 44, background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-card)', padding: '36px 40px' }}>
          <h3 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 20, marginBottom: 20, display:'flex', alignItems:'center', gap:10 }}>
            <Globe2 size={20} strokeWidth={2}/>Environmental & Social Impacts
          </h3>
          <div className="rg-2" style={{ gap: 10 }}>
            {impacts.map((imp, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Check size={15} strokeWidth={2.5} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: 2 }}/>
                <span style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6 }}>{imp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Characteristics */}
        <div className="rg-2" style={{ marginTop: 28, gap: 22 }}>
          <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-card)', padding: '28px 26px' }}>
            <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 14, display:'flex', alignItems:'center', gap:9 }}><Factory size={17} strokeWidth={2}/>Our Plants Are Characterised By:</h4>
            <NList items={['Modular design', 'Operator-oriented implementation', 'Prefabricated and pre-tested construction', 'Fully integrated systems']} />
          </div>
          <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-card)', padding: '28px 26px' }}>
            <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 14, display:'flex', alignItems:'center', gap:9 }}><Wrench size={17} strokeWidth={2}/>We Take Responsibility For Our Plants:</h4>
            <NList items={['Service and maintenance included', '24/7 hotline for error analysis and troubleshooting']} />
          </div>
        </div>

        {/* CTA */}
        <div style={{ marginTop: 44, background: 'var(--color-field)', borderRadius:'var(--radius-card)', padding: 'var(--space-xl)' }}>
          <h3 style={{ fontWeight:600, color: 'var(--color-paper)', fontSize: 'clamp(1.5rem,2.5vw,2rem)', marginBottom: 14 }}>
            We Create a Sustainable, Efficient and Economic Solution
          </h3>
          <p style={{ color: 'var(--color-on-field-2)', fontSize: 16, maxWidth: 600, margin: '0 0 28px', lineHeight:1.6 }}>
            Join us in our mission to create a greener and more sustainable future for India. Contact us today to explore how we can assist you in setting up a CBG (Bio-CNG) manufacturing plant at your location.
          </p>
          <button className="btn-white" onClick={() => setPage('contact')}>
            Contact Us Today <ArrowRight size={15} strokeWidth={2.25}/>
          </button>
        </div>
      </Sec>

      {/* Both spellings: browsers write `: `, pre-rendered HTML has `:` */}
      <style dangerouslySetInnerHTML={{__html:`@media(max-width:900px){
        div[style*="grid-template-columns: 1fr 1fr"],div[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:1fr!important}
        div[style*="grid-template-columns: 64px 1fr"],div[style*="grid-template-columns:64px 1fr"]{grid-template-columns:1fr!important}
      }`}}/>
    </div>
  )
}


/* ══ PROJECTS ═════════════════════════════════ */
const PAGE_SIZE=15
const FILTERS=[['All','All projects'],['rooftop','Rooftop Solar'],['ground','Ground Mounted & Solar Park'],['floting','Floating Solar'],['carport','Solar Carport'],['Enargystorage','Battery Energy Storage'],['transformer','Sub-Stations'],['wind','Wind Turbine'],['bio_CNG','Bio CNG']]
const ALL_SHOTS=Object.entries(LATEST_GALLERY).flatMap(([folder,files])=>files.map(file=>({folder,file})))
// "All" opens on built sites rather than the carport drawings that come first in the data
const ALL_ORDER=['rooftop','ground','floting','transformer','Enargystorage','bio_CNG','wind','carport']
const MIXED=[...ALL_SHOTS].map((x,i)=>({x,k:ALL_SHOTS.slice(0,i).filter(y=>y.folder===x.folder).length})).sort((a,b)=>a.k-b.k||ALL_ORDER.indexOf(a.x.folder)-ALL_ORDER.indexOf(b.x.folder)).map(o=>o.x)
const shotSrc=g=>encodeURI(`${IMG}Latest_Solar_Projects/${g.folder}/${g.file}`)
const isFilm=g=>g.file.toLowerCase().endsWith('.mp4')

export function Projects(){
  const[filter,setFilter]=useState('All')
  const[count,setCount]=useState(PAGE_SIZE)
  const[open,setOpen]=useState(-1)
  const box=useRef(null)
  const gallery=filter==='All'?MIXED:ALL_SHOTS.filter(g=>g.folder===filter)
  const step=d=>setOpen(i=>(i+d+gallery.length)%gallery.length)
  const isOpen=open>-1

  useEffect(()=>{
    if(!isOpen)return
    const opener=document.activeElement
    const key=e=>{
      if(e.key==='Escape')setOpen(-1)
      if(e.key==='ArrowLeft')step(-1)
      if(e.key==='ArrowRight')step(1)
      if(e.key==='Tab'){
        const f=[...box.current.querySelectorAll('button')],at=f.indexOf(document.activeElement)
        e.preventDefault();f[(at+(e.shiftKey?-1:1)+f.length)%f.length].focus()
      }
    }
    window.addEventListener('keydown',key)
    document.body.style.overflow='hidden'
    box.current?.querySelector('.lb-close')?.focus()
    return()=>{window.removeEventListener('keydown',key);document.body.style.overflow='';opener?.focus?.()}
  },[isOpen,gallery.length])

  return(
    <>
      <PageHero title="Our Projects" subtitle="Solar and renewable energy projects across India, photographed on site."/>
      <section className="section">
        <div className="chips" role="group" aria-label="Filter projects">
          {FILTERS.map(([f,l])=><button key={f} type="button" className="chip" aria-pressed={filter===f} onClick={()=>{setFilter(f);setCount(PAGE_SIZE)}}>{l}</button>)}
        </div>
        <div className="gal">
          {gallery.slice(0,count).map((g,i)=>(
            <button key={`${g.folder}-${g.file}`} type="button" onClick={()=>setOpen(i)} aria-label={`Open ${GALLERY_FOLDER_LABELS[g.folder]} ${isFilm(g)?'video':'photo'} ${i+1}`}>
              <div className="photo">{isFilm(g)?<video src={shotSrc(g)} muted playsInline preload="metadata"/>:<img src={shotSrc(g)} alt="" loading="lazy"/>}</div>
              {isFilm(g)&&<span className="play"><Play size={22} aria-hidden="true"/></span>}
            </button>
          ))}
        </div>
        {count<gallery.length&&<button type="button" className="btn-outline" onClick={()=>setCount(c=>c+PAGE_SIZE)}>Load more ({gallery.length-count} more)</button>}
      </section>
      {isOpen&&(
        <div className="lb" ref={box} role="dialog" aria-modal="true" aria-label="Project photo" onClick={e=>{if(e.target===e.currentTarget)setOpen(-1)}}>
          <button type="button" onClick={()=>step(-1)} aria-label="Previous"><ArrowLeft size={20} aria-hidden="true"/></button>
          {isFilm(gallery[open])?<video key={open} src={shotSrc(gallery[open])} controls autoPlay muted playsInline/>:<img src={shotSrc(gallery[open])} alt={`${GALLERY_FOLDER_LABELS[gallery[open].folder]} project`}/>}
          <button type="button" onClick={()=>step(1)} aria-label="Next"><ArrowRight size={20} aria-hidden="true"/></button>
          <button type="button" className="lb-close" onClick={()=>setOpen(-1)} aria-label="Close preview"><X size={20} aria-hidden="true"/></button>
        </div>
      )}
    </>
  )
}

/* ══ CALCULATOR ═══════════════════════════════ */
const BILL_MIN = 500, BILL_MAX = 100000

export function Calculator(){
  const[type,setType]=useState(draft.type)
  const[bill,setBill]=useState(draft.bill)
  const[typing,setTyping]=useState(false)
  const shownBill=Math.round(useGlide(bill))

  // Derived so the figures stay live once the estimate has been run once.
  const result=useMemo(()=>estimate(bill,type),[bill,type])
  const life=useMemo(()=>lifetime(result),[result])
  const after=Math.max(0,Math.round(bill-result.annSav/12))
  const cut=bill>0?Math.min(100,Math.round((1-after/bill)*100)):0

  const fmt = v=>{
    if(v>=10000000){ const n=v/10000000; return (Number.isInteger(n)?n:n.toFixed(1))+'CR' }
    if(v>=100000){ const n=v/100000; return (Number.isInteger(n)?n:n.toFixed(1))+'L' }
    if(v>=1000){ const n=v/1000; return (Number.isInteger(n)?n:n.toFixed(1))+'k' }
    return v
  }
  const commercialOptions=[4000,7000,10000,20000,30000,40000,50000,100000,500000,1000000,3000000,5000000,10000000]
  const residentialOptions=[1000,2000,3000,4000,5000,6000,7000,8000,9000,10000,15000,20000,25000]
  const opts = type==='commercial'?commercialOptions:residentialOptions

  const rows=[
    ['Annual generation',<><Num value={result.annUnits}/> kWh</>],
    ['Roof area required',<><Num value={result.area}/> sqft</>],
    ['Payback period',<><Num value={result.payback} digits={1}/> years</>],
    ['Base price (excl. subsidy & GST)',<Num value={result.base} format={inr}/>],
    ['PM Surya Ghar subsidy',<span key={`${type}${result.subsidy}`} className="swap">{result.subsidy>0?`− ${inr(result.subsidy)}`:type==='home'?'Not applicable':'N/A (commercial)'}</span>],
    ['Effective cost *',<Num value={result.eff} format={inr}/>],
    ['Monthly bill with solar',<>{after===0?'≈ ₹0':<Num value={after} format={inr}/>} <span className="calc-tag"><Num value={cut}/>% lower</span></>],
    ['Saved over 25 years',<><Num value={life.total} format={inr}/> <span className="calc-tag"><Num value={Number(life.roi.toFixed(1))} digits={1}/>× its cost</span></>],
    ['CO₂ saved per year',<><Num value={result.co2}/> kg, like planting <Num value={result.trees}/> trees</>],
  ]
  const along=Math.min(1,Math.max(0,(bill-BILL_MIN)/(BILL_MAX-BILL_MIN)))

  return(
    <>
      <PageHero title="Solar Calculator" subtitle="Enter your monthly electricity bill to get an instant estimate for rooftop or ground installations."/>
      <section className="section">
        <div className="calc">
          <div className="calc-in">
            <div className="seg" role="group" aria-label="Type of property">
              {[['home','Residential'],['commercial','Commercial / Industrial']].map(([v,l])=><button key={v} type="button" aria-pressed={type===v} onClick={()=>setType(v)}>{l}</button>)}
            </div>
            <label htmlFor="bill">Monthly electricity bill</label>
            <div className="calc-amount">
              <span>₹</span>
              <input id="bill" type="number" inputMode="numeric" min="0" value={typing?bill:shownBill} onFocus={()=>setTyping(true)} onBlur={()=>setTyping(false)} onChange={e=>setBill(Number(e.target.value))}/>
              <small>per month</small>
            </div>
            <div className="slide" style={{'--along':along}}>
              <input type="range" aria-label="Monthly electricity bill slider" min={BILL_MIN} max={BILL_MAX} step={500} value={Math.min(bill,BILL_MAX)} onChange={e=>setBill(Number(e.target.value))}/>
              <span aria-hidden="true"/>
            </div>
            <div className="calc-ends"><span>₹500</span><span>₹1,00,000</span></div>
            <span id="quick">Quick select</span>
            <div className="chips" key={type} role="group" aria-labelledby="quick">
              {opts.map((v,i)=><button key={v} type="button" className="calc-chip" style={{'--i':i}} aria-pressed={bill===v} onClick={()=>setBill(v)}>₹{fmt(v)}</button>)}
            </div>
            <LifeChart life={life}/>
          </div>
          <div className="calc-out field" aria-live="polite">
            <dl className="calc-big">
              <div><dt>Ideal system size</dt><dd><Num value={result.kwp} digits={1}/> kW</dd></div>
              <div><dt>Annual savings</dt><dd><Num value={result.annSav} format={inr}/></dd></div>
            </dl>
            <dl className="calc-rows">{rows.map(([l,v])=><div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
            <small>* Taxes &amp; net-metering charges extra. 25-year figures assume tariffs rise {ESC*100}% and output falls {DEG*100}% a year. PM Surya Ghar subsidy for residential ≤10 kW. Estimates vary by location and site conditions.</small>
          </div>
        </div>
      </section>
      <section className="section flush"><OfficeMap/></section>
    </>
  )
}

/* ══ BLOGS ════════════════════════════════════ */
/* ══ BLOGS ══════════════════════════════════ */
// Pulls the <article> body out of a blog HTML file and drops its <h1> (PageHero shows the title)
const articleBody = raw => (raw.match(/<article[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? raw).replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '')
const readTime = html => `${Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200))} min read`

const BLOG_HTML = import.meta.glob('../blogs/**/*.html', { query: '?raw', import: 'default', eager: true })

export const BLOG_POSTS = BLOGS.map(b => b.file ? { ...b, html: articleBody(BLOG_HTML[`../blogs/${b.file}`]) } : b)

export function Blogs({ setPage }){
  return(
    <>
      <PageHero title="Blogs" subtitle="Insights, updates and stories from the GreenChip Energy team."/>
      <section className="section">
        <div className="pic-grid">
          {BLOG_POSTS.map(post=>(
            <PageLink key={post.slug} to={post.page} setPage={setPage} className="pic-card wide">
              <div className="photo"><img src={`${IMG}${post.img}`} alt="" loading="lazy"/></div>
              <p className="meta">{post.tag}, {post.date}, {post.readTime ?? readTime(post.html)}</p>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
            </PageLink>
          ))}
        </div>
      </section>
    </>
  )
}

/* ══════════════════════════════════════════════════════════════
   BLOG DETAIL — generic page for posts written as HTML in src/blogs
   Route: each post's `page` key in BLOG_POSTS
══════════════════════════════════════════════════════════════ */
export function BlogPost({ post, setPage }){
  return (
    <>
      <PageHero title={post.title} subtitle={`By GreenChip Energy, ${post.date}, ${readTime(post.html)}`} img={`${IMG_BASE}${post.img}`} breadcrumb={`Blogs → ${post.tag}`} whole/>
      <section className="section">
        <div className="article">
          <PageLink to="blogs" setPage={setPage} className="text-link">Back to blogs</PageLink>
          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: post.html }}/>
          <div className="banner field">
            <h3>Planning a solar or energy infrastructure project?</h3>
            <p>Talk to the GreenChip Energy team about design, procurement, installation, and long-term asset management.</p>
            <PageLink to="contact" setPage={setPage} className="btn-white">Contact us</PageLink>
          </div>
        </div>
      </section>
    </>
  )
}

/* ══════════════════════════════════════════════════════════════
   BLOG DETAIL — Full Energy Infrastructure Stack 2026
   Route: 'blog_full_energy_stack'
══════════════════════════════════════════════════════════════ */
export function BlogFullEnergyStack({ setPage }){
  const stack = [
    { title: 'Solar Generation (On Grid & Off Grid)', desc: 'Turnkey photovoltaic systems designed and delivered for commercial, industrial, and public sector clients across rural and urban India, for new build, refurbishment, and existing buildings.' },
    { title: 'Solar Asset Management', desc: 'Expert consultation on system design and performance optimization, continuous performance monitoring using advanced systems, and data analytics with comprehensive reporting on energy production, system efficiency, and financial performance.' },
    { title: 'Battery Energy Storage & Distributed Renewable Energy', desc: 'Storage infrastructure supporting reliable power availability alongside variable renewable generation, part of the core initial focus area.' },
    { title: 'Green Hydrogen', desc: 'Named specifically as part of the core focus, alongside solar and storage — reflecting broader involvement in emerging clean energy carriers beyond electricity alone.' },
    { title: 'CBG (Bio-CNG) Production', desc: 'Customized production plant solutions, delivering a high-quality product with product guarantee and after-sales services, and support in securing subsidy money and loans for the investment.' },
    { title: 'Substation EPC & Transmission (up to 400/220/132kV)', desc: "EHV substation design, transmission line engineering, and HVDC converter substation capability — the critical infrastructure connecting generated power to where it's actually needed." },
  ]

  const comparison = [
    ['Performance issues discovered only after significant energy loss', 'Continuous monitoring identifies anomalies proactively'],
    ['Limited visibility into actual system efficiency', 'Data analytics and comprehensive reporting on production and efficiency'],
    ['Reactive troubleshooting', 'Expert consultation actively optimizing performance over time'],
  ]

  const checklist = [
    'Map your actual project needs across the full chain. Generation, storage, ongoing asset management, and grid connection each matter for a complete project.',
    'Consider the coordination cost of using separate vendors. A single accountable provider spanning multiple stages can reduce handoff risk and delay.',
    'Ask about ongoing asset management, not just installation. Ongoing monitoring and optimization protect the long-term value of a generation investment.',
    'Consider whether your project involves non-electricity renewable needs too. Green hydrogen and Bio-CNG capability extends beyond standard solar/storage projects.',
    'Confirm genuine grid-connection and substation capability if relevant. This final link matters directly for larger commercial or industrial projects.',
  ]

  const faqs = [
    { q: "What is GreenChip Energy's core focus area?", a: 'Solar energy (On Grid and Off Grid), battery energy storage systems, distributed renewable energy, and green hydrogen, headquartered in Hyderabad and operating Pan India.' },
    { q: 'Does GreenChip Energy offer ongoing support after installation?', a: 'Yes — solar asset management services including expert consultation, performance monitoring, and data analytics and reporting.' },
    { q: 'Does GreenChip Energy handle grid connection infrastructure too?', a: 'Yes — Substation EPC solutions up to 400/220/132kV, including HVDC converter substation capability.' },
    { q: 'What other renewable capabilities does GreenChip Energy offer?', a: 'CBG (Bio-CNG) production plant solutions, alongside their core solar, storage, and hydrogen focus.' },
  ]

  return (
    <div style={{ background: 'var(--color-paper)' }}>
      <PageHero
        title="From Generation to Grid: GreenChip Energy's Full Energy Infrastructure Stack"
        subtitle="By GreenChip Energy, updated August 2026, 9 min read"
        img={`${IMG_BASE}blog-full-energy-infrastructure-stack-2026.jpeg`}
        breadcrumb="Blogs → Full Energy Infrastructure Stack"
        whole
      />

      <Sec bg="var(--color-paper)">
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <button className="btn-outline" onClick={() => setPage('blogs')}>
            <ArrowLeft size={14} strokeWidth={2.25}/>Back to Blogs
          </button>

          <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6, marginBottom: 30 }}>
            Most renewable energy providers specialize in one link of the chain — panel installation, or battery supply, or grid connection work. Coordinating across separate vendors for each piece is exactly where many energy infrastructure projects lose time and accountability. GreenChip Energy is built to span the entire chain itself.
          </p>

          <H3>A Genuinely Broad Core Focus</H3>
          <div style={{ background: 'var(--color-paper-2)', borderLeft: '4px solid var(--color-accent)', borderRadius:'var(--radius-card)', padding: '22px 26px', margin: '18px 0 30px' }}>
            <p style={{ color: 'var(--color-ink)', fontWeight: 600, fontSize: 16, lineHeight:1.6, margin: 0 }}>
              Headquartered in Hyderabad, we work across Pan India and provide sustainable, cost efficient and resilient solutions as a service to commercial and industrial customers. We have a core initial focus on Solar energy On Grid, Off Grid, Battery energy storage system, Distributed Renewable energy and Green Hydrogen.
            </p>
          </div>

          <H3>The Full Stack, Piece by Piece</H3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 30 }}>
            {stack.map((s, i) => (
              <div key={i} className="card-flat o-card" style={{ padding: '22px 24px' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight:600, fontSize: 16, marginBottom: 10, }}>{i + 1}</div>
                <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 8 }}>{s.title}</h4>
                <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>

          <H3>Why Spanning This Full Chain Matters</H3>
          <Body>
            With our leading expertise in system design and installation, an integrated renewable energy service is provided from the design and consultation stage right through to installation and performance monitoring. A project requiring both new solar generation and the substation infrastructure to connect it to the grid can be handled by a single accountable provider, rather than coordinating separately between a solar EPC contractor and an entirely different electrical infrastructure firm.
          </Body>

          <H3>Investor-Facing Infrastructure Support Too</H3>
          <div style={{ background: 'var(--color-paper-2)', borderLeft: '4px solid var(--color-accent)', borderRadius:'var(--radius-card)', padding: '22px 26px', margin: '18px 0 30px' }}>
            <p style={{ color: 'var(--color-ink)', fontWeight: 600, fontSize: 16, lineHeight:1.6, margin: 0 }}>
              We support investors for energy transition infrastructure assets for Industry decarbonisation. This reflects a role extending beyond direct client project delivery alone — supporting the broader financial infrastructure behind energy transition projects, relevant to investors specifically focused on decarbonisation assets.
            </p>
          </div>

          <H3>Why Generation Without Asset Management Leaves Value on the Table</H3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 30 }}>
            {comparison.map(([without, wth], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} className="o-blog-compare">
                <div style={{ background: 'var(--color-error-paper)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-control)', padding: '14px 16px', color: 'var(--color-error)', fontSize: 16, lineHeight:1.6 }}>{without}</div>
                <div style={{ background: 'var(--color-paper-2)', border: '1px solid var(--color-rule)', borderRadius:'var(--radius-control)', padding: '14px 16px', color: 'var(--color-ink)', fontSize: 16, lineHeight:1.6 }}>{wth}</div>
              </div>
            ))}
          </div>

          <H3>Why Bio-CNG Reflects Genuine Sector Breadth</H3>
          <Body>
            By partnering with GreenChip on CBG (Bio-CNG) production, clients contribute to India's green energy goals while tapping into the growing market demand for sustainable and renewable fuels. This capability sits meaningfully outside the electricity-generation focus of solar and battery storage, reflecting genuine breadth into the broader renewable fuel and waste-to-energy sector, not just a single narrow specialization.
          </Body>

          <H3>Why the Substation Capability Completes the Chain</H3>
          <Body>
            Generated power — whether from solar, distributed renewable sources, or elsewhere — genuinely needs reliable transmission infrastructure to actually reach its destination. GreenChip's substation EPC work, trusted by major industrial names and approved by Power Grid Corporation of India, means this critical final link isn't outsourced to a separate, uncoordinated vendor.
          </Body>

          <H3>A Practical Checklist for Evaluating a Full-Stack Energy Infrastructure Partner</H3>
          <NList items={checklist}/>

          <div style={{ background: 'var(--color-field)', borderRadius:'var(--radius-card)', padding: 'var(--space-xl)', margin: '36px 0' }}>
            <h3 style={{ fontWeight:600, color: 'var(--color-paper)', fontSize: 'clamp(1.3rem,2.5vw,1.7rem)', marginBottom: 12 }}>
              Work With a Provider Spanning the Full Energy Infrastructure Chain
            </h3>
            <p style={{ color: 'var(--color-on-field-2)', fontSize: 16, maxWidth: 560, margin: '0 0 24px', lineHeight:1.6 }}>
              Solar generation, asset management, battery storage, green hydrogen, Bio-CNG, and substation transmission — all from one accountable partner.
            </p>
            <button className="btn-white" onClick={() => setPage('contact')}>
              Explore GreenChip Energy <ArrowRight size={15} strokeWidth={2.25}/>
            </button>
          </div>

          <H3>Frequently Asked Questions</H3>
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 30 }}>
            {faqs.map((f, i) => (
              <div key={i} style={{ borderBottom: '1px solid var(--color-rule)', padding: '18px 0' }}>
                <h4 style={{ fontWeight:600, color: 'var(--color-ink)', fontSize: 16, marginBottom: 8 }}>{f.q}</h4>
                <p style={{ color: 'var(--color-ink-2)', fontSize: 16, lineHeight:1.6, margin: 0 }}>{f.a}</p>
              </div>
            ))}
          </div>

          <H3>Final Thoughts</H3>
          <Body>
            Energy infrastructure projects genuinely lose coordination and accountability when spread across separate, uncoordinated vendors for generation, storage, and grid connection. Spanning solar generation, ongoing asset management, battery storage, green hydrogen, Bio-CNG, and substation transmission up to 400/220/132kV under one provider addresses this directly.
          </Body>
          <Body>
            With genuine breadth across the full energy infrastructure chain, backed by real industrial trust and government-level approval for its highest-stakes transmission work, GreenChip Energy offers commercial, industrial, and public sector clients a genuinely integrated path from generation to grid.
          </Body>

          <div style={{ background: 'var(--color-paper-2)', borderRadius:'var(--radius-control)', padding: '18px 22px', fontSize: 16, color: 'var(--color-ink-2)', lineHeight:1.6, marginTop: 30 }}>
            <strong style={{ color: 'var(--color-ink-2)' }}>Note:</strong> This article reflects the services and information published by GreenChip Energy on greenchipenergy.com at the time of writing. Service availability and project scope may vary; please contact GreenChip Energy directly for current details relevant to your specific project.
          </div>
        </div>
      </Sec>

      <style>{`@media(max-width:640px){.o-blog-compare{grid-template-columns:1fr!important}}`}</style>
    </div>
  )
}

export function Careers(){
  const[open,setOpen]=useState(null)
  const perks=[['Impact','Work on projects powering thousands of homes'],['Growth','Fast-track your career in renewable energy'],['Culture','Collaborative, purpose-driven team'],['Innovation','Solar, storage & hydrogen technology']]
  return(
    <>
      <PageHero title="Careers" subtitle="Join us in powering India's clean energy revolution." img={`${IMG}site/panellift.webp`}/>
      <section className="section">
        <div className="split top">
          <div className="prose-col">
            <h2>Saving the day, every day</h2>
            <p>Our amazing people work together to deliver the exceptional every day, united in our purpose to unleash limitless energy.</p>
            <p>Each person is vital. Daily we're servicing solar panels; collaborating to build India's biggest EPC partner. Join a team that matters.</p>
          </div>
          <dl className="prose-col contact-list">{perks.map(([t,d])=><div key={t}><dd>{t}</dd><dt>{d}</dt></div>)}</dl>
        </div>
      </section>
      <section className="section tint">
        <Head title="10 positions open"/>
        <ul className="jobs">
          {JOBS.map((j,i)=>(
            <li key={j.title}>
              <div className="job-head">
                <button type="button" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)}>
                  <Plus size={20} aria-hidden="true"/>
                  <span><h3>{j.title}</h3>{j.dept}, {j.type.toLowerCase()}</span>
                </button>
                <a href="https://forms.gle/XX6yqFdGb1n1CxVJA" target="_blank" rel="noopener noreferrer" className="btn-outline" aria-label={`Apply for ${j.title}`}>Apply now</a>
              </div>
              {open===i&&(
                <div className="job-body">
                  <p>{j.desc}</p>
                  <div className="g2">
                    <div><h4>Key responsibilities</h4><ul>{j.resp.map(r=><li key={r}>{r}</li>)}</ul></div>
                    <div><h4>Requirements</h4><ul>{j.req.map(r=><li key={r}>{r}</li>)}</ul></div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="section"><OfficeMap/></section>
    </>
  )
}

/* ══ CONTACT ══════════════════════════════════ */
const CONTACT_API = '/api/send-contact.php'

export function   Contact({setPage}){
  const[form,setForm]=useState({name:'',email:'',phone:'',subject:'',message:''})
  const[sent,setSent]=useState(false)
  const[loading,setLoading]=useState(false)
  const[error,setError]=useState('')

  const handleSubmit = async()=>{
    setError('')
    if(!form.name||!form.email||!form.message) return alert('Please fill in name, email, and message')
    
    setLoading(true)
    try{
      const response = await fetch(CONTACT_API, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if(!response.ok){
        throw new Error(data.error || 'Failed to send')
      }

      setSent(true)
      setForm({name:'',email:'',phone:'',subject:'',message:''})
      setTimeout(()=>setSent(false),3000)
    }catch(err){
      console.error('Error:', err)
      setError(`Failed to send: ${err.message}`)
    }finally{
      setLoading(false)
    }
  }

  const set=k=>e=>setForm({...form,[k]:e.target.value})

  return(
    <>
      <PageHero title="Contact Us" subtitle="Get in touch with our solar energy experts today."/>
      <section className="section">
        <div className="split top">
          <div className="prose-col">
            {sent?(
              <div className="stack" role="status">
                <h2>Message sent</h2>
                <p>We'll get back to you within 24 hours.</p>
                <button type="button" className="btn-outline" onClick={()=>{setSent(false);setError('')}}>Send another</button>
              </div>
            ):(
              <form className="form" onSubmit={e=>{e.preventDefault();handleSubmit()}}>
                <label>Full name<input className="input" name="name" autoComplete="name" value={form.name} onChange={set('name')} required/></label>
                <label>Email address<input className="input" name="email" autoComplete="email" type="email" value={form.email} onChange={set('email')} required/></label>
                <label>Phone number<input className="input" name="phone" autoComplete="tel" type="tel" value={form.phone} onChange={set('phone')}/></label>
                <label>Subject<input className="input" name="subject" value={form.subject} onChange={set('subject')}/></label>
                <label className="full">Your message<textarea className="input" name="message" value={form.message} onChange={set('message')} rows={7} required/></label>
                {error&&<p className="note-error" role="alert">{error}</p>}
                <button type="submit" className="btn-primary full" disabled={loading}>{loading?<><Loader2 size={18} className="spin" aria-hidden="true"/>Sending…</>:'Send message'}</button>
              </form>
            )}
          </div>
          <dl className="prose-col contact-list">
            <div><dt>Phone</dt><dd><a href="tel:+918464884642">84648 84642</a><br/><a href="tel:+919010100808">90101 00808</a></dd></div>
            <div><dt>Email</dt><dd><a href="mailto:info@greenchipenergy.com">info@greenchipenergy.com</a></dd></div>
            <div><dt>Office</dt><dd>G2, Pavani Homes, Plot 64, Road No. 70, Journalist Colony, Jubilee Hills, Hyderabad, Telangana 500033</dd></div>
            <div><dt>Hours</dt><dd>Mon–Fri, 10:00 AM – 6:00 PM</dd></div>
          </dl>
        </div>
      </section>
      <section className="section flush"><OfficeMap/></section>
    </>
  )
}
