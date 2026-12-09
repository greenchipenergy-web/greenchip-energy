/* Inner page title on a photograph, or on the forest field when there is none.
   `whole` shows the picture uncropped under the title (blog banners carry text). */
export default function PageHero({title,subtitle,img,breadcrumb,whole}){
  const crumb=(breadcrumb||'').split(' → ').slice(0,-1).join(' / ')
  const photo=img&&!whole
  return(
    <>
      <header className={`ph field${photo?' with-photo':''}${whole?' with-banner':''}`}>
        {photo&&<img className="ph-bg" src={img} alt="" fetchpriority="high"/>}
        <div className="ph-in">
          {crumb&&<p className="ph-crumb">{crumb}</p>}
          <div className="ph-row">
            <h1 className={title.length>34?'long':undefined}>{title}</h1>
            {subtitle&&<p>{subtitle}</p>}
          </div>
        </div>
      </header>
      {whole&&<div className="ph-banner"><img src={img} alt=""/></div>}
    </>
  )
}
