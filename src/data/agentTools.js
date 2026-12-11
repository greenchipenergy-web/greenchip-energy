/* Read-only tools for AI agents. The same list is offered two ways:
   - in the browser through WebMCP (src/main.jsx registers them on page load)
   - over MCP at https://www.greenchipenergy.com/mcp (server.js)
   Every tool only reads public information; none of them sends anything or changes data. */
import { COMPANY, ROUTES, pageInfo, BLOG_PAGES } from './seo.js'
import { estimate, lifetime, YEARS, ESC, DEG } from './solar.js'

const SERVICES = ['services', 'epc', 'financing', 'assetmanagement', 'initiatives', 'ni_hydrogen', 'ni_cbg']
const READ_ONLY = { readOnlyHint: true }

export const AGENT_TOOLS = [
  {
    name: 'get_company_info',
    title: 'GreenChip Energy contact and company details',
    description: 'Contact details (phones, email, WhatsApp, office address, hours), legal name, founding year, service area and key page links for GreenChip Energy, a solar EPC company in Hyderabad, India.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
    run: () => ({
      ...COMPANY,
      pages: Object.fromEntries(['about', 'contact', 'calculator', 'terms', 'privacy', 'warranty'].map(p => [p, pageInfo(p).url])),
    }),
  },
  {
    name: 'list_solutions_and_services',
    title: 'Solar solutions and services',
    description: 'Lists what GreenChip Energy offers: solar solutions (rooftop, ground-mounted, solar parks, BESS, floating, carport, hybrid, substations, wind) and services (EPC, financing, asset management, green hydrogen, Bio-CNG), each with a short description and page URL.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
    run: () => ({
      solutions: ROUTES.filter(r => r.startsWith('sol_')).map(pageInfo),
      services: SERVICES.map(pageInfo),
    }),
  },
  {
    name: 'list_blog_posts',
    title: 'Solar guides and blog posts',
    description: 'Lists GreenChip Energy’s guides and blog posts about solar in India (costs, subsidies, net metering, EPC), with title, URL and summary. Each URL also serves Markdown with Accept: text/markdown.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Optional words to filter by, matched against title and summary (e.g. "subsidy", "Hyderabad")' } },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
    run: ({ query } = {}) => {
      const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
      const posts = BLOG_PAGES().map(pageInfo)
      return { posts: words.length ? posts.filter(p => words.every(w => `${p.title} ${p.description}`.toLowerCase().includes(w))) : posts }
    },
  },
  {
    name: 'estimate_solar_system',
    title: 'Solar system size, cost and savings estimate',
    description: 'Estimates the solar system size, price, PM Surya Ghar subsidy, yearly savings, payback and 25-year savings from a monthly electricity bill in India, using the same formula as the calculator at https://www.greenchipenergy.com/calculator/. Rough guide only: taxes and net-metering charges are extra and site conditions vary.',
    inputSchema: {
      type: 'object',
      properties: {
        monthly_bill_inr: { type: 'number', minimum: 500, maximum: 10000000, description: 'Average monthly electricity bill in Indian rupees' },
        customer_type: { type: 'string', enum: ['home', 'commercial'], description: '"home" for residential, "commercial" for commercial or industrial' },
      },
      required: ['monthly_bill_inr', 'customer_type'],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
    run: ({ monthly_bill_inr, customer_type }) => {
      const bill = Number(monthly_bill_inr)
      if (!Number.isFinite(bill) || bill < 500) throw new Error('monthly_bill_inr must be a number of at least 500')
      if (!['home', 'commercial'].includes(customer_type)) throw new Error('customer_type must be "home" or "commercial"')
      const r = estimate(bill, customer_type), life = lifetime(r)
      return {
        system_size_kw: r.kwp,
        yearly_generation_kwh: r.annUnits,
        yearly_savings_inr: r.annSav,
        roof_or_land_area_sq_ft: r.area,
        price_before_subsidy_inr: r.base,
        pm_surya_ghar_subsidy_inr: r.subsidy,
        price_after_subsidy_inr: r.eff,
        simple_payback_years: r.payback,
        savings_over_25_years_inr: life.total,
        net_gain_over_25_years_inr: life.net,
        co2_avoided_kg_per_year: r.co2,
        assumptions: `Excludes taxes and net-metering charges. ${YEARS}-year figures assume tariffs rise ${ESC * 100}% and output falls ${DEG * 100}% a year. Subsidy applies to homes only.`,
        get_a_quote: pageInfo('contact').url,
      }
    },
  },
]

// MCP-style tool result
export const toolResult = data => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], structuredContent: data })
