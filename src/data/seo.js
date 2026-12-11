/* URLs and SEO tags for every page. Used at runtime by App.jsx (routing + updating
   <head> on navigation) and at build time by vite.config.js (a pre-rendered HTML file
   per URL so link previews and crawlers see the right tags without running JS). */
import { SOLUTIONS } from './content.js'
import { BLOGS } from './blogs.js'
import { FAQ } from './faq.js'

export const SITE_URL = 'https://www.greenchipenergy.com'
const SITE_NAME = 'GreenChip Energy'
const DEFAULT_IMAGE = '/images/blog-greenchip-smart-solar-epc-india.jpg'
const LOGO = '/images/logo1.png'

const PAGES = {
  home: { path: '/', title: 'GreenChip Energy: Solar EPC Company in Hyderabad, India', description: 'GreenChip Energy is a Hyderabad solar EPC company serving industry, business and government across India. Rooftop, ground and floating solar, BESS and more.' },
  about: { path: '/about/', title: 'About Us: Solar EPC Company in Hyderabad', description: 'Since 2017, Hyderabad-based GreenChip Energy has delivered turnkey renewable energy solutions to commercial, industrial and public sector clients across India.' },
  values: { path: '/values/', title: 'Our Values', description: 'The values that guide how GreenChip Energy designs, builds and maintains solar and renewable energy projects across India.' },
  approach: { path: '/approach/', title: 'Our Approach to Solar Projects', description: 'The proven four-stage methodology GreenChip Energy uses to deliver renewable energy projects, from first consultation to commissioning.' },
  ethics: { path: '/ethics/', title: 'Ethics & Principles', description: 'The ethics and principles behind GreenChip Energy’s work with clients, partners and communities.' },
  team: { path: '/team/', title: 'Our Team', description: 'Meet the leadership and engineering team behind GreenChip Energy’s solar and energy infrastructure projects.' },
  solutions: { path: '/solutions/', title: 'Solar & Renewable Energy Solutions', description: 'Rooftop, ground-mounted, floating and carport solar, solar parks, battery storage, hybrid solar-wind, wind turbines and substations from GreenChip Energy.' },
  services: { path: '/services/', title: 'Solar EPC, Financing & O&M Services', description: 'Solar EPC, financing, asset management and operations & maintenance services from GreenChip Energy for projects across India.' },
  epc: { path: '/epc/', title: 'Solar EPC Services in India', description: 'Turnkey solar Engineering, Procurement and Construction from GreenChip Energy — from design and sourcing to installation, commissioning and monitoring.' },
  financing: { path: '/financing/', title: 'Solar Financing: CAPEX, Leasing & PPA', description: 'Capex, PPA and OPEX financing options for commercial and industrial solar projects with GreenChip Energy — go solar with little or no upfront cost.' },
  assetmanagement: { path: '/asset-management/', title: 'Solar Asset Management', description: 'Solar asset management from GreenChip Energy: performance monitoring, data analytics and expert optimisation to protect long-term plant returns.' },
  projects: { path: '/projects/', title: 'Solar Projects Across India', description: 'Solar and renewable energy projects delivered by GreenChip Energy across India, with photos from our latest installations.' },
  calculator: { path: '/calculator/', title: 'Solar Calculator: Size, Cost & Savings', description: 'Estimate your rooftop or ground-mount solar system size, cost and savings with the GreenChip Energy solar calculator.' },
  careers: { path: '/careers/', title: 'Solar Careers & Jobs', description: 'Join GreenChip Energy and help power India’s clean energy transition. See current openings in solar engineering, projects and more.' },
  blogs: { path: '/blogs/', title: 'Solar Blogs & Guides for India', description: 'Insights, guides and updates from GreenChip Energy on solar EPC, rooftop solar, battery storage, substations and India’s clean energy market.' },
  contact: { path: '/contact/', title: 'Contact Us for a Solar Quote', description: 'Get in touch with GreenChip Energy’s solar experts in Hyderabad for a quote or consultation on your solar or energy infrastructure project.' },
  initiatives: { path: '/initiatives/', title: 'New Initiatives', description: 'GreenChip Energy’s new initiatives beyond solar, including green hydrogen and compressed biogas (Bio-CNG) production.' },
  ni_hydrogen: { path: '/initiatives/green-hydrogen/', title: 'Green Hydrogen Solutions', description: 'Green hydrogen solutions from GreenChip Energy, part of our core focus alongside solar and battery energy storage.' },
  terms: { path: '/terms/', title: 'Terms & Conditions', description: 'Terms and conditions for using the GreenChip Energy website and services, operated by GreenChip Emerging Projects Private Limited, Hyderabad.' },
  privacy: { path: '/privacy/', title: 'Privacy Policy', description: 'How GreenChip Energy collects, uses and protects personal data under India’s Digital Personal Data Protection Act, 2023.' },
  warranty: { path: '/warranty/', title: 'Warranty Policy', description: 'Warranty terms for solar modules, inverters, structures and workmanship on projects installed by GreenChip Energy.' },
  ni_cbg: { path: '/initiatives/bio-cng/', title: 'CBG (Bio-CNG) Production Plants', description: 'Customised CBG (Bio-CNG) production plant solutions from GreenChip Energy, with product guarantee, after-sales service and subsidy and loan support.' },
}

const SOLUTION_DESCRIPTIONS = {
  rooftop: 'Commercial and industrial rooftop solar from GreenChip Energy: cut energy costs, lower your carbon footprint and earn from excess power sold to the grid.',
  ground: 'Ground-mounted solar for any scale of deployment, optimally tilted and oriented for maximum generation on commercial and industrial land.',
  solarpark: 'Utility-scale solar parks from GreenChip Energy: grid-level PV power stations with shared grid connection and infrastructure for lower per-unit cost.',
  bess: 'Battery energy storage (BESS) paired with solar: store excess daytime solar and use it at night or during outages, with lithium-ion and LiFePO4 systems.',
  floating: 'Floating solar for reservoirs, irrigation tanks and industrial ponds: clean energy plus up to 70% less water evaporation.',
  carport: 'Solar carports turn parking areas into power plants, generating clean energy while shading vehicles, without using extra land.',
  hybrid: 'Hybrid solar and wind systems with GreenChip controllers for uninterrupted power and instant changeover between grid and off-grid sources.',
  substation: 'EPC of switchyards and substations up to 400/220/132 kV: supply, erection, testing and commissioning, plus EHV substation and transmission line engineering.',
  wind: 'Wind farm project development from GreenChip Energy, starting with securing the best land for your wind farm to harness India’s wind potential.',
}

const KEYWORDS = {
  home: 'solar EPC company, solar company in Hyderabad, commercial solar India, industrial solar, GreenChip Energy',
  about: 'GreenChip Energy, solar EPC company Hyderabad, renewable energy company India',
  values: 'GreenChip Energy values, solar company India',
  approach: 'solar project process, solar EPC methodology, GreenChip Energy',
  ethics: 'GreenChip Energy ethics, responsible solar company',
  team: 'GreenChip Energy team, solar engineers Hyderabad',
  solutions: 'solar solutions India, rooftop solar, ground-mounted solar, floating solar, BESS, solar carport, substations',
  services: 'solar EPC services, solar financing, solar O&M, solar asset management India',
  epc: 'solar EPC services, solar EPC contractor India, turnkey solar, engineering procurement construction',
  financing: 'solar financing India, solar PPA, RESCO model, CAPEX solar loan, solar leasing',
  assetmanagement: 'solar asset management, solar plant monitoring, solar O&M India',
  projects: 'solar projects India, commercial solar installations, GreenChip Energy projects',
  calculator: 'solar calculator India, solar savings calculator, solar system size calculator, solar payback',
  careers: 'solar jobs Hyderabad, solar careers India, GreenChip Energy careers',
  blogs: 'solar blog India, solar EPC guides, rooftop solar guide',
  contact: 'contact GreenChip Energy, solar quote Hyderabad, solar consultation India',
  initiatives: 'green hydrogen, Bio-CNG, GreenChip Energy initiatives',
  ni_hydrogen: 'green hydrogen India, green hydrogen solutions, electrolyser',
  ni_cbg: 'CBG plant, Bio-CNG plant India, compressed biogas production',
  terms: 'GreenChip Energy terms and conditions',
  privacy: 'GreenChip Energy privacy policy, DPDP Act',
  warranty: 'GreenChip Energy warranty, solar panel warranty, solar workmanship warranty',
}
for (const [page, keywords] of Object.entries(KEYWORDS)) PAGES[page].keywords = keywords

for (const s of SOLUTIONS) {
  PAGES[`sol_${s.id}`] = { path: `/solutions/${s.id}/`, title: s.sub ? `${s.title} — ${s.sub}` : s.title, description: SOLUTION_DESCRIPTIONS[s.id] ?? s.tagline, keywords: `${s.title}, ${s.sub}, ${s.title} India, solar EPC company, ${SITE_NAME}`, image: `/images/${s.img}` }
}
PAGES.rooftop = PAGES.sol_rooftop // legacy alias used by some buttons

for (const b of BLOGS) {
  PAGES[b.page] = { path: `/blogs/${b.slug}/`, title: b.metaTitle, description: b.description, keywords: b.keywords, image: `/images/${b.img}`, blog: b }
}

/** Every distinct URL, for pre-rendering and the sitemap. */
export const ROUTES = Object.keys(PAGES).filter(p => p !== 'rooftop')

export const pathForPage = page => (PAGES[page] ?? PAGES.home).path

export function pageForPath(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  return ROUTES.find(p => PAGES[p].path === path) ?? 'notfound'
}

const abs = path => SITE_URL + encodeURI(path)

const ORG_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`
const PHONES = ['+91 84648 84642', '+91 90101 00808']
const EMAIL = 'info@greenchipenergy.com'
const ADDRESS = 'G2, Pavani Homes, Plot 64, Road No. 70, Journalist Colony, Jubilee Hills'

const ORGANIZATION = {
  '@type': ['Organization', 'LocalBusiness'],
  '@id': ORG_ID,
  name: SITE_NAME,
  alternateName: ['GreenChip', 'GCE', 'Green Chip Energy'],
  legalName: 'GreenChip Emerging Projects Private Limited',
  url: `${SITE_URL}/`,
  logo: abs(LOGO),
  image: abs(DEFAULT_IMAGE),
  description: PAGES.home.description,
  foundingDate: '2017',
  telephone: PHONES[0],
  email: EMAIL,
  address: { '@type': 'PostalAddress', streetAddress: ADDRESS, addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode: '500033', addressCountry: 'IN' },
  geo: { '@type': 'GeoCoordinates', latitude: 17.4251103, longitude: 78.4031862 },
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '18:00' },
  areaServed: { '@type': 'Country', name: 'India' },
  contactPoint: PHONES.map(telephone => ({ '@type': 'ContactPoint', telephone, email: EMAIL, contactType: 'sales', areaServed: 'IN' })),
  sameAs: ['https://www.instagram.com/greenchipenergy', 'https://www.facebook.com/share/18fBecZWgx/'],
  knowsAbout: ['Solar EPC', ...SOLUTIONS.map(s => s.title), 'Solar financing', 'Solar asset management', 'Green hydrogen', 'Bio-CNG'],
}

/** Public facts and page list, for the agent tools (src/data/agentTools.js). */
export const COMPANY = {
  name: SITE_NAME, legalName: ORGANIZATION.legalName, founded: '2017', website: `${SITE_URL}/`,
  phones: PHONES, email: EMAIL, whatsapp: '+91 84648 84642',
  address: `${ADDRESS}, Hyderabad, Telangana 500033, India`,
  hours: 'Monday to Friday, 10:00 to 18:00 IST', serviceArea: 'All of India',
  clients: 'Commercial, industrial, public sector and residential',
  description: PAGES.home.description, social: ORGANIZATION.sameAs,
}
export const pageInfo = page => ({ title: PAGES[page].blog?.title ?? PAGES[page].title, url: abs(PAGES[page].path), description: PAGES[page].description })
export const BLOG_PAGES = () => ROUTES.filter(r => PAGES[r].blog)

export const faqSchema = (items, url) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: items.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
})

const SERVICE_PAGES = { epc: 'Solar EPC', financing: 'Solar financing', assetmanagement: 'Solar asset management', ni_hydrogen: 'Green hydrogen solutions', ni_cbg: 'CBG (Bio-CNG) production plants' }
const PARENTS = { epc: 'services', financing: 'services', assetmanagement: 'services', ni_hydrogen: 'initiatives', ni_cbg: 'initiatives', values: 'about', approach: 'about', ethics: 'about', team: 'about' }
const PAGE_TYPES = { about: 'AboutPage', contact: 'ContactPage', solutions: 'CollectionPage', blogs: 'CollectionPage', projects: 'CollectionPage' }
const CRUMBS = { about: 'About Us', services: 'Services', solutions: 'Solutions', initiatives: 'New Initiatives', blogs: 'Blogs' }

/** Structured data for one page: who the company is, what this page is, and what it offers. */
function graphFor(page, p, title, url, image) {
  const inLanguage = p.blog?.lang ?? 'en-IN'
  const graph = [
    ORGANIZATION,
    { '@type': 'WebSite', '@id': WEBSITE_ID, url: `${SITE_URL}/`, name: SITE_NAME, publisher: { '@id': ORG_ID }, inLanguage: 'en-IN' },
    { '@type': PAGE_TYPES[page] ?? 'WebPage', '@id': `${url}#webpage`, url, name: title, description: p.description, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORG_ID }, primaryImageOfPage: image, inLanguage },
  ]
  if (p.path !== '/') {
    const parent = p.blog ? 'blogs' : page.startsWith('sol_') ? 'solutions' : PARENTS[page]
    const trail = [['Home', SITE_URL + '/'], ...(parent ? [[CRUMBS[parent], abs(PAGES[parent].path)]] : []), [p.blog?.title ?? CRUMBS[page] ?? p.title, url]]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })
  } else graph.push(faqSchema(FAQ, url))
  const solution = page.startsWith('sol_') && SOLUTIONS.find(s => `sol_${s.id}` === page)
  if (solution || SERVICE_PAGES[page]) {
    const name = solution ? solution.title : SERVICE_PAGES[page]
    graph.push({ '@type': 'Service', '@id': `${url}#service`, name, serviceType: name, description: p.description, url, image, provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'India' } })
  }
  if (page === 'solutions' || page === 'blogs') {
    const items = ROUTES.filter(r => page === 'blogs' ? PAGES[r].blog : r.startsWith('sol_'))
    graph.push({ '@type': 'ItemList', itemListElement: items.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: PAGES[r].blog?.title ?? PAGES[r].title, url: abs(PAGES[r].path) })) })
  }
  if (page === 'calculator') graph.push({ '@type': 'WebApplication', name: 'GreenChip Solar Calculator', url, description: p.description, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' }, provider: { '@id': ORG_ID } })
  if (p.blog) graph.push({
    '@type': 'BlogPosting', '@id': `${url}#article`, headline: p.blog.title, description: p.description, image,
    datePublished: p.blog.datePublished, dateModified: p.blog.dateModified ?? p.blog.datePublished,
    author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: { '@id': `${url}#webpage` },
    articleSection: p.blog.tag, keywords: p.keywords, inLanguage,
  })
  return graph
}

export function seoForPage(page) {
  if (page === 'notfound') return { title: `Page not found | ${SITE_NAME}`, noindex: true }
  const p = PAGES[page] ?? PAGES.home
  // The company name goes last, and only where search results have room to show it
  const bare = p.title.replace(` | ${SITE_NAME}`, '')
  const title = bare.includes(SITE_NAME) || bare.length > 50 ? bare : `${bare} | ${SITE_NAME}`
  const url = abs(p.path)
  const image = abs(p.image ?? DEFAULT_IMAGE)
  const jsonLd = { '@context': 'https://schema.org', '@graph': graphFor(page, p, title, url, image) }
  return { title, description: p.description, keywords: p.keywords, url, image, type: p.blog ? 'article' : 'website', publishedTime: p.blog?.datePublished, modifiedTime: p.blog && (p.blog.dateModified ?? p.blog.datePublished), jsonLd }
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The <head> tags for a page. Every tag carries data-seo so the app can swap them on navigation. */
export function renderHead(seo) {
  const meta = (attr, key, value) => value ? `<meta data-seo ${attr}="${key}" content="${esc(value)}"/>` : ''
  if (seo.noindex) return `<title data-seo>${esc(seo.title)}</title>\n  ${meta('name', 'robots', 'noindex')}`
  return [
    `<title data-seo>${esc(seo.title)}</title>`,
    meta('name', 'description', seo.description),
    meta('name', 'keywords', seo.keywords),
    meta('name', 'author', SITE_NAME),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
    meta('name', 'geo.region', 'IN-TG'),
    meta('name', 'geo.placename', 'Hyderabad'),
    `<link data-seo rel="canonical" href="${esc(seo.url)}"/>`,
    meta('property', 'og:type', seo.type),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', seo.title),
    meta('property', 'og:description', seo.description),
    meta('property', 'og:url', seo.url),
    meta('property', 'og:image', seo.image),
    meta('property', 'og:image:alt', seo.title),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'article:published_time', seo.publishedTime),
    meta('property', 'article:modified_time', seo.modifiedTime),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', seo.title),
    meta('name', 'twitter:description', seo.description),
    meta('name', 'twitter:image', seo.image),
    meta('name', 'twitter:image:alt', seo.title),
    seo.jsonLd ? `<script data-seo type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n  ')
}

/** Swap the current page's tags into <head> (client-side navigation). */
export function applySeo(seo) {
  // A freshly opened built page already has its own tags, including its FAQ data
  if (document.head.querySelector('link[data-seo][rel=canonical]')?.href === (seo.url ?? null)) return
  document.head.querySelectorAll('[data-seo]').forEach(el => el.remove())
  document.head.insertAdjacentHTML('beforeend', renderHead(seo))
}

export function renderSitemap() {
  const urls = ROUTES.map(page => {
    const lastmod = PAGES[page].blog ? `<lastmod>${PAGES[page].blog.dateModified ?? PAGES[page].blog.datePublished}</lastmod>` : ''
    const image = PAGES[page].image ? `<image:image><image:loc>${esc(abs(PAGES[page].image))}</image:loc></image:image>` : ''
    return `  <url><loc>${esc(abs(PAGES[page].path))}</loc>${lastmod}${image}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`
}

/** llms.txt: a short guide to the site for AI assistants (https://llmstxt.org). */
export function renderLlms() {
  const link = page => `- [${PAGES[page].blog?.title ?? PAGES[page].title}](${abs(PAGES[page].path)}): ${PAGES[page].description}`
  const list = pages => pages.map(link).join('\n')
  return `# ${SITE_NAME}

> ${PAGES.home.description}

- Legal name: ${ORGANIZATION.legalName}
- Founded: 2017
- Office: ${ADDRESS}, Hyderabad, Telangana 500033, India
- Phone: ${PHONES.join(', ')}
- Email: ${EMAIL}
- Hours: Monday to Friday, 10:00 to 18:00 IST
- Service area: all of India
- Clients: commercial, industrial, public sector and residential

## Solutions

${list(ROUTES.filter(r => r.startsWith('sol_')))}

## Services

${list(['services', 'epc', 'financing', 'assetmanagement', 'calculator'])}

## Company

${list(['about', 'approach', 'team', 'projects', 'initiatives', 'ni_hydrogen', 'ni_cbg', 'contact'])}

## Common questions

${FAQ.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}

## Guides

${list(ROUTES.filter(r => PAGES[r].blog))}

## Legal

${list(['terms', 'privacy', 'warranty'])}

## For AI agents

- [MCP server](${SITE_URL}/mcp): read-only tools for company details, solutions, guides and solar estimates (Streamable HTTP; card at ${SITE_URL}/.well-known/mcp/server-card.json)
- Every page is also available as Markdown: send \`Accept: text/markdown\` or add \`index.md\` to a page URL, for example ${SITE_URL}/about/index.md

## Optional

- [Full text of the site](${SITE_URL}/llms-full.txt): every page above in one plain-text file
${list(['values', 'ethics', 'careers', 'blogs'])}
`
}
