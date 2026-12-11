// Drafts a blog post with OpenAI (Responses API). Body: { topic, keywords?, tag?, notes? }
// Returns the draft fields; the dashboard saves them to the blogs table.
import { HttpError, json, requireAdmin, serve } from '../_shared/auth.ts'

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const MODEL = 'gpt-6.1-terra'

const SYSTEM = `You write blog posts for GreenChip Energy (greenchipenergy.com), a solar and energy-infrastructure EPC company based in Hyderabad, India, founded in 2017.
What the company does: rooftop, ground-mounted, floating and carport solar; battery energy storage (BESS) and hybrid systems; substations and transmission up to 400kV; green hydrogen and Bio-CNG initiatives; O&M, SCADA monitoring and asset management; solar financing support. Clients range from homes to commercial & industrial and utility-scale projects across India.

Readers are Indian homeowners, businesses and project developers. Write in clear Indian English, practical and specific: costs in ₹, Indian schemes (PM Surya Ghar, state DISCOM net-metering, MNRE rules), real decision criteria. Aim for about 1,500 to 2,200 words.

Accuracy rules:
- Do not invent statistics, quotes, client names, project figures or sources. Use ranges and say "typically" or "about" when a figure varies. If you are not sure a figure is current, leave it out.
- Never claim awards, certifications or partnerships for GreenChip Energy beyond what is stated above.

HTML rules for content_html:
- Wrap everything in <article class="blog-article"> ... </article>.
- Start with one <h1> holding the title, then an intro of 1-2 <p>.
- Use <h2> for sections, <h3> for sub-sections, plus <p>, <ul>/<ol>/<li>, <strong>, <em>, <table> with <thead>/<tbody> where a comparison helps, and <hr> between major sections.
- Include a short "Quick answer" section near the top.
- End with an <h2>FAQs</h2> section: 5-7 questions, each as <h3>N. Question?</h3> followed by one <p> answer.
- No <html>, <head>, <style>, <script>, inline styles, classes (other than the article's), images or links to other sites.

Metadata rules:
- slug: lowercase words joined by hyphens, 3-8 words, no year unless the topic is year-specific.
- meta_title: at most 60 characters. description: 140-160 characters. excerpt: 1-2 sentences for the blog list.
- keywords: 4-7 comma-separated search phrases, ending with "GreenChip Energy".
- tag: a short category such as "Local Guide", "Cost Guide", "Company Insight", "Policy Update", "Technical Guide".
- title: put a colon between a short headline and a subtitle when it reads naturally (e.g. "Rooftop Solar for Factories: Costs and Payback in Telangana"); the cover image shows the headline large and the subtitle smaller.
- image_prompt: one or two sentences describing a photograph for the cover that fits this article, set in India (e.g. solar panels on a factory roof in Hyderabad with the city behind). Describe only the scene: no text, logos or people's faces.`

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['slug', 'title', 'meta_title', 'description', 'excerpt', 'keywords', 'tag', 'content_html', 'image_prompt'],
  properties: {
    slug: { type: 'string' },
    title: { type: 'string' },
    meta_title: { type: 'string' },
    description: { type: 'string' },
    excerpt: { type: 'string' },
    keywords: { type: 'string' },
    tag: { type: 'string' },
    content_html: { type: 'string' },
    image_prompt: { type: 'string' },
  },
}

serve(async req => {
  if (!OPENAI_API_KEY) throw new HttpError(500, 'OPENAI_API_KEY secret is not set')
  await requireAdmin(req)
  const { topic, keywords, tag, notes } = await req.json()
  if (!topic || typeof topic !== 'string') throw new HttpError(400, 'Topic is required')

  const brief = [
    `Topic: ${topic}`,
    keywords && `Target keywords: ${keywords}`,
    tag && `Category tag to use: ${tag}`,
    notes && `Extra notes from the editor:\n${notes}`,
  ].filter(Boolean).join('\n')

  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_output_tokens: 32000,
      reasoning: { effort: 'medium' },
      input: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: brief },
      ],
      text: { format: { type: 'json_schema', name: 'blog_draft', schema: SCHEMA, strict: true } },
    }),
  })
  if (!res.ok) throw new HttpError(502, `OpenAI ${res.status}: ${await res.text()}`)
  const response = await res.json()

  if (response.status === 'incomplete') {
    const reason = response.incomplete_details?.reason
    if (reason === 'max_output_tokens') throw new HttpError(502, 'The draft was cut off. Try a narrower topic.')
    throw new HttpError(502, `OpenAI stopped early: ${reason ?? 'unknown reason'}`)
  }

  type Part = { type: string; text?: string; refusal?: string }
  const parts: Part[] = (response.output ?? [])
    .filter((item: { type: string }) => item.type === 'message')
    .flatMap((item: { content: Part[] }) => item.content)
  if (parts.some(p => p.type === 'refusal')) throw new HttpError(422, 'The model declined this topic. Try rewording it.')
  const text = parts.find(p => p.type === 'output_text')?.text
  if (!text) throw new HttpError(502, 'OpenAI returned no draft')

  const draft = JSON.parse(text)
  draft.slug = String(draft.slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return json({ ...draft, topic })
})
