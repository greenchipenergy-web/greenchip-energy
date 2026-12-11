import{useState,useEffect,useCallback}from'react'
import'./index.css'
import Navbar from'./components/Navbar.jsx'
import Footer from'./components/Footer.jsx'
import Home from'./pages/Home.jsx'
import PageHero from'./components/PageHero.jsx'
import{PageLink}from'./components/ui.jsx'
import LeadForm from'./components/LeadForm.jsx'
import{About,Values,Approach,Ethics,Team}from'./pages/About.jsx'
import{Solutions,SolutionDetail}from'./pages/Solutions.jsx'
import{Services,EPC}from'./pages/Services.jsx'
import FinancingPage from'./pages/FinancingPage.jsx'
import AssetManagementPage from'./pages/AssetManagementPage.jsx'
import { Initiatives, HydrogenPage, CBGPage, Projects, Calculator, Careers, Blogs, BLOG_POSTS, BlogPost, BlogFullEnergyStack, Contact } from './pages/Other.jsx'
import TermsAndConditions from'./pages/TermsAndConditions.jsx'
import PrivacyPolicy from'./pages/PrivacyPolicy.jsx'
import WarrantyPolicy from'./pages/WarrantyPolicy.jsx'
import{SOLUTIONS}from'./data/content.js'
import{pathForPage,pageForPath,seoForPage,applySeo}from'./data/seo.js'

/* ── WhatsApp button ─────────────────────────── */
function WhatsApp(){
  const waNumber = '918464884642' // international format: country code + number (replace if needed)
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hello GreenChip, I have a query about your services")}`
  return (
    <a className="wa" href={waUrl} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
    </a>
  )
}

/* Unknown address. The server sends it with a 404 status (public/.htaccess). */
const NotFound=({setPage})=>(
  <>
    <PageHero title="Page not found" subtitle="This address does not exist, or the page has moved."/>
    <section className="section">
      <div className="actions">
        <PageLink to="home" setPage={setPage} className="btn-primary">Go to home</PageLink>
        <PageLink to="solutions" setPage={setPage} className="btn-outline">Solutions</PageLink>
        <PageLink to="contact" setPage={setPage} className="btn-outline">Contact</PageLink>
      </div>
    </section>
  </>
)

/* ── Page router ─────────────────────────────── */
function PageView({page,setPage}){
  // Check if it's a solution detail page (sol_rooftop, sol_ground, etc.)
  if(page.startsWith('sol_')){
    const id=page.replace('sol_','')
    return <SolutionDetail id={id} setPage={setPage}/>
  }

  const map={
    notfound:    <NotFound    setPage={setPage}/>,
    home:        <Home        setPage={setPage}/>,
    financing:   <FinancingPage setPage={setPage}/>,
    assetmanagement: <AssetManagementPage setPage={setPage} />,
    about:       <About       setPage={setPage}/>,
    values:      <Values/>,
    approach:    <Approach/>,
    ethics:      <Ethics/>,
    team:        <Team/>,
    solutions:   <Solutions   setPage={setPage}/>,
    rooftop:     <SolutionDetail id="rooftop" setPage={setPage}/>,
    services:    <Services    setPage={setPage}/>,
    epc:         <EPC/>,
    projects:    <Projects/>,
    calculator:  <Calculator/>,
    careers:     <Careers/>,
    blogs:       <Blogs      setPage={setPage}/>,
    blog_full_energy_stack: <BlogFullEnergyStack setPage={setPage}/>,
    ...Object.fromEntries(BLOG_POSTS.filter(p=>p.html).map(p=>[p.page,<BlogPost post={p} setPage={setPage}/>])),
    contact:     <Contact setPage={setPage}/>,
    terms:       <TermsAndConditions/>,
    privacy:     <PrivacyPolicy/>,
    warranty:    <WarrantyPolicy/>,
    initiatives:  <Initiatives    setPage={setPage} />,
    ni_hydrogen:  <HydrogenPage  setPage={setPage} />,   
    ni_cbg:       <CBGPage       setPage={setPage} />,   
  }
  return map[page]||<Home setPage={setPage}/>
}

export default function App({first}){
  const[page,setPageState]=useState(first)
  const [leadVisible,setLeadVisible] = useState(false)

  // Each page has its own URL (see src/data/seo.js); keep the address bar and history in sync
  const setPage=useCallback(next=>{
    const path=pathForPage(next)
    if(path!==window.location.pathname) window.history.pushState(null,'',path)
    setPageState(next)
  },[])
  useEffect(()=>{
    const onPop=()=>setPageState(pageForPath(window.location.pathname))
    window.addEventListener('popstate',onPop)
    return()=>window.removeEventListener('popstate',onPop)
  },[])

  useEffect(()=>{window.scrollTo(0,0);applySeo(seoForPage(page))},[page])

  return(
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar page={page} setPage={setPage} onQuote={()=>setLeadVisible(true)}/>
      <main id="main">
        <PageView page={page} setPage={setPage}/>
      </main>
      <Footer setPage={setPage}/>
      <WhatsApp/>
      {/* Phone and tablet action bar */}
      <div className="bar">
        <PageLink className="btn-outline" to="calculator" setPage={setPage}>Calculate</PageLink>
        <button type="button" className="btn-primary" onClick={()=>setLeadVisible(true)}>Get a quote</button>
      </div>
      <LeadForm visible={leadVisible} setVisible={setLeadVisible} />
    </>
  )
}
