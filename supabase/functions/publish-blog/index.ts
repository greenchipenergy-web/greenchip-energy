// Publishes a saved blog to GitHub in one commit. Body: { id }
// Writes src/blogs/<n>/<slug>.html, public/images/blog-<slug>.<ext> and a new first entry
// in src/data/blogs.js. Hostinger deploys the site when the commit lands on the branch.
import { encodeBase64 } from 'jsr:@std/encoding@1/base64'
import { HttpError, json, requireAdmin, serve } from '../_shared/auth.ts'

const REPO = Deno.env.get('GITHUB_REPO') ?? 'greenchipenergy-web/greenchip-energy'
const BRANCH = Deno.env.get('GITHUB_BRANCH') ?? 'main'
const TOKEN = Deno.env.get('GITHUB_TOKEN')
const BLOGS_JS = 'src/data/blogs.js'
const LIST_START = 'export const BLOGS = [\n'

async function gh(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'blog-dashboard',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })
  if (!res.ok) {
    const err = new HttpError(res.status === 422 ? 409 : 502, `GitHub ${init.method ?? 'GET'} ${path}: ${res.status} ${await res.text()}`)
    throw Object.assign(err, { githubStatus: res.status })
  }
  return res.json()
}

const post = (path: string, body: unknown, method = 'POST') => gh(path, { method, body: JSON.stringify(body) })
const decodeUtf8Base64 = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), c => c.charCodeAt(0)))

function blogEntry(blog: Record<string, string>, file: string, img: string) {
  const now = new Date()
  const ist = new Date(now.getTime() + 5.5 * 3600 * 1000)          // dates as seen in India
  const fields = {
    slug: blog.slug,
    page: `blog_${blog.slug.replace(/-/g, '_')}`,
    file,
    img,
    tag: blog.tag,
    title: blog.title,
    metaTitle: blog.meta_title,
    description: blog.description,
    excerpt: blog.excerpt,
    keywords: blog.keywords,
    date: ist.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    datePublished: ist.toISOString().slice(0, 10),
  }
  const lines = Object.entries(fields).map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`)
  return { page: fields.page, text: `  {\n${lines.join('\n')}\n  },\n` }
}

async function commitOnce(blog: Record<string, string>, image: { bytes: Uint8Array; ext: string }) {
  const ref = await gh(`/git/ref/heads/${BRANCH}`)
  const head = ref.object.sha
  const headCommit = await gh(`/git/commits/${head}`)

  const blogsFile = await gh(`/contents/${BLOGS_JS}?ref=${head}`)
  const blogsJs = decodeUtf8Base64(blogsFile.content)
  if (!blogsJs.includes(LIST_START)) throw new HttpError(500, `${BLOGS_JS} no longer starts its list with "${LIST_START.trim()}"`)

  const dirs: { name: string; type: string }[] = await gh(`/contents/src/blogs?ref=${head}`)
  const next = Math.max(0, ...dirs.filter(d => d.type === 'dir' && /^\d+$/.test(d.name)).map(d => +d.name)) + 1

  const file = `${next}/${blog.slug}.html`
  const img = `blog-${blog.slug}.${image.ext}`
  const entry = blogEntry(blog, file, img)
  if (blogsJs.includes(`slug: '${blog.slug}'`) || blogsJs.includes(`slug: "${blog.slug}"`) || blogsJs.includes(entry.page))
    throw new HttpError(409, `A blog with the slug "${blog.slug}" is already on the site. Change the slug and save.`)

  let html = blog.content_html.trim()
  if (!/<article[\s>]/.test(html)) html = `<article class="blog-article">\n${html}\n</article>`

  const files = [
    { path: `src/blogs/${file}`, content: html + '\n', encoding: 'utf-8' },
    { path: `public/images/${img}`, content: encodeBase64(image.bytes), encoding: 'base64' },
    { path: BLOGS_JS, content: blogsJs.replace(LIST_START, LIST_START + entry.text), encoding: 'utf-8' },
  ]
  const tree = await post('/git/trees', {
    base_tree: headCommit.tree.sha,
    tree: await Promise.all(files.map(async f => ({
      path: f.path, mode: '100644', type: 'blob',
      sha: (await post('/git/blobs', { content: f.content, encoding: f.encoding })).sha,
    }))),
  })
  const commit = await post('/git/commits', { message: `Add blog: ${blog.title}`, tree: tree.sha, parents: [head] })
  await post(`/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false }, 'PATCH')
  return commit.html_url as string
}

serve(async req => {
  if (!TOKEN) throw new HttpError(500, 'GITHUB_TOKEN secret is not set')
  const db = await requireAdmin(req)
  const { id } = await req.json()

  const { data: blog, error } = await db.from('blogs').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!blog) throw new HttpError(404, 'Blog not found. It may have been removed when newer blogs were added.')
  if (blog.status === 'published') throw new HttpError(409, 'This blog is already published')
  if (!blog.image_path) throw new HttpError(400, 'Add a cover image before publishing')

  const { data: file, error: imgErr } = await db.storage.from('blog-images').download(blog.image_path)
  if (imgErr || !file) throw new HttpError(500, `Could not read the cover image: ${imgErr?.message}`)
  const ext = (blog.image_path.split('.').pop() ?? 'jpg').toLowerCase().replace('jpeg', 'jpg')
  const image = { bytes: new Uint8Array(await file.arrayBuffer()), ext }

  let commitUrl: string
  try {
    commitUrl = await commitOnce(blog, image)
  } catch (e) {
    // The branch moved between reading and updating it: try once more on the new head
    if ((e as { githubStatus?: number }).githubStatus !== 422) throw e
    commitUrl = await commitOnce(blog, image)
  }

  const { error: upErr } = await db.from('blogs')
    .update({ status: 'published', published_at: new Date().toISOString(), commit_url: commitUrl })
    .eq('id', id)
  if (upErr) throw upErr
  return json({ commit_url: commitUrl })
})
