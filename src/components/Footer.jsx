import{IMG}from'../data/content.js'
import{PageLink}from'./ui.jsx'

const COLS=[
  ['Company',[['about','About Us'],['values','Our Values'],['approach','Our Approach'],['ethics','Ethics'],['team','Team'],['blogs','Blogs'],['careers','Careers']]],
  ['Solutions',[['sol_rooftop','Rooftop Solar'],['sol_ground','Ground Mounted'],['sol_solarpark','Solar Park'],['sol_floating','Floating Solar'],['sol_hybrid','Hybrid Systems'],['sol_wind','Wind Turbine'],['solutions','All Solutions']]],
  ['Services',[['epc','EPC Services'],['financing','Financing Models'],['assetmanagement','Asset Management'],['initiatives','New Initiatives'],['projects','Our Projects'],['calculator','Solar Calculator']]],
]

export default function Footer({setPage}){
  const notify=()=>window.dispatchEvent(new Event('nav-change'))
  const go=p=>{setPage(p);window.scrollTo(0,0);notify()}
  return(
    <footer className="foot field">
      <div className="foot-grid">
        <div className="foot-brand">
          <img src={`${IMG}GCE___8_-removebg-preview.png`} alt="GreenChip Energy" width="577" height="433" loading="lazy"/>
          <p>Turnkey solar and renewable energy solutions across India. EPC, storage, hybrid and grid solutions since 2017.</p>
          <div className="foot-social">
            <a href="https://www.instagram.com/greenchipenergy?igsh=MXZkbTE5a280OGhxNQ%3D%3D&utm_source=qr" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/share/18fBecZWgx/?mibextid=wwXIfr" target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </div>
        {COLS.map(([title,links])=>(
          <div key={title} className="foot-col">
            <h2>{title}</h2>
            {links.map(([p,l])=><PageLink key={p} to={p} setPage={setPage} onGo={notify}>{l}</PageLink>)}
          </div>
        ))}
      </div>
      <div className="foot-contact">
        <address>G2, Pavani Homes, Plot 64, Road No. 70, Journalist Colony, Jubilee Hills, Hyderabad, Telangana 500033</address>
        <div><a href="tel:+918464884642">84648 84642</a><a href="tel:+919010100808">90101 00808</a></div>
        <div><a href="mailto:info@greenchipenergy.com">info@greenchipenergy.com</a>Mon–Fri, 10:00 AM – 6:00 PM</div>
      </div>
      <div className="foot-end">
        <span>© 2017 GreenChip Emerging Projects Private Limited. All Rights Reserved.</span>
        <div>
          {[['Terms & Conditions','terms'],['Privacy Policy','privacy'],['Warranty Policy','warranty']].map(([label,key])=>(
            <button key={key} type="button" className="foot-link" onClick={()=>go(key)}>{label}</button>
          ))}
        </div>
      </div>
    </footer>
  )
}
