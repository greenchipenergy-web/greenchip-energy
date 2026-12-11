// Generates the cover photo for a blog with OpenAI's image model. Body: { prompt?, title }
// Returns { b64 } (JPEG). The dashboard adds the title and contact bar on top (src/admin/thumbnail.js).
import { HttpError, json, requireAdmin, serve } from '../_shared/auth.ts'

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const MODEL = 'gpt-image-2.6-flare'

// House style for every cover, so the title can sit on the left of the frame
const STYLE = `Photorealistic, premium editorial photograph for a solar energy company blog cover in India.
Bright, clean morning light with a soft warm sun flare; airy, slightly hazy sky.
Composition: the main subject fills the right half of the frame; the left half is calm, bright and uncluttered (open sky or soft-focus background) so a headline can be placed there.
Natural greens and blues, crisp detail, shallow depth of field in the background.
Absolutely no text, letters, numbers, logos, watermarks, signs or people's faces.`

serve(async req => {
  if (!OPENAI_API_KEY) throw new HttpError(500, 'OPENAI_API_KEY secret is not set')
  await requireAdmin(req)
  const { prompt, title } = await req.json()
  const scene = String(prompt || '').trim() || `A scene that illustrates: ${String(title ?? '').trim()}`
  if (!scene.trim()) throw new HttpError(400, 'Title or image prompt is required')

  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      prompt: `${STYLE}\n\nScene: ${scene}`,
      size: '1536x1024',
      quality: 'medium',
      output_format: 'jpeg',
      output_compression: 90,
      n: 1,
    }),
  })
  if (!res.ok) throw new HttpError(502, `OpenAI image ${res.status}: ${await res.text()}`)
  const data = await res.json()
  const b64 = data?.data?.[0]?.b64_json
  if (!b64) throw new HttpError(502, 'OpenAI returned no image')
  return json({ b64 })
})
