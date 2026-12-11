import { build, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ROUTES, pathForPage, seoForPage, faqSchema, renderHead, renderSitemap, renderLlms } from './src/data/seo.js'

const SEO_SLOT = /<!--seo-->[\s\S]*?<!--\/seo-->/
const withSeo = (html, seo) => html.replace(SEO_SLOT, () => `<!--seo-->\n  ${renderHead(seo)}\n  <!--/seo-->`)

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', rarr: '→', hellip: '…', times: '×' }
const decode = s => s.replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? m)
const plain = html => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim()

// Page HTML as simple Markdown, for llms-full.txt
const toMarkdown = html => decode(html
  .replace(/<span aria-hidden="true">[^<]*<\/span>/g, '')   // animated figures repeat their value for screen readers
  .replace(/<\/(a|b|strong|span|dt|dd)>(?=<)/g, '</$1> ')
  .replace(/<(script|style|svg|form|button|iframe)\b[\s\S]*?<\/\1>/g, '')
  .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${'#'.repeat(Math.min(6, +n + 1))} ${plain(t)}\n\n`)
  .replace(/<li[^>]*>/g, '\n- ').replace(/<\/t[dh]>/g, ' | ').replace(/<br[^>]*>/g, '\n')
  .replace(/<\/(p|div|tr|ul|ol|dl|dt|dd|table|section|article|figure|figcaption|blockquote)>/g, '\n')
  .replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').replace(/^- *\n+/gm, '- ').trim()

// Questions and answers under an article's FAQ heading: a heading (or a bold line) per question
function findFaq(html) {
  const part = html.split(/<h[23][^>]*>(?=(?:(?!<\/h[23]>)[\s\S])*?(?:FAQ|Frequently Asked))/).pop()
  if (part === html) return []
  const section = part.replace(/^[\s\S]*?<\/h[23]>/, '').split(/<h2|<\/article>|<footer/)[0]
  return [...section.matchAll(/<(h[34]|strong)[^>]*>((?:(?!<\/\1>)[\s\S])*?\?\s*)<\/\1>([\s\S]*?)(?=<h[34]|<p[^>]*>\s*<strong|<li[^>]*>\s*<strong|<hr|$)/g)]
    .map(([, , q, a]) => [plain(q).replace(/^(Q?\d+[.):]|Q[.:])\s*/, ''), plain(a).replace(/^A[.:]\s*/, '')]).filter(([q, a]) => q && a && !q.startsWith('Planning a solar'))   // the call to action under each article is not a question
}

// Fills index.html's SEO slot, and on build writes one HTML file per URL
// (dist/about/index.html, dist/blogs/<slug>/index.html, ...) with that page's tags and
// its content, plus sitemap.xml, llms.txt and llms-full.txt. Search engines, link
// previews and AI crawlers get everything without running JavaScript.
function seoPages() {
  let outDir, root
  return {
    name: 'seo-pages',
    configResolved(config) { root = config.root; outDir = join(root, config.build.outDir) },
    transformIndexHtml: html => withSeo(html, seoForPage('home')),
    async closeBundle() {
      if (!outDir || this.meta.watchMode) return
      const ssrDir = join(root, 'node_modules/.prerender')
      await build({ root, configFile: false, logLevel: 'warn', plugins: [react()], build: { ssr: 'src/prerender.jsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false } })
      const { renderPage } = await import(`${pathToFileURL(join(ssrDir, 'prerender.js'))}?${Date.now()}`)
      rmSync(ssrDir, { recursive: true, force: true })
      const template = readFileSync(join(outDir, 'index.html'), 'utf8')
      const full = []
      for (const page of ROUTES) {
        const body = renderPage(page), seo = seoForPage(page)
        const main = body.match(/<main[^>]*>([\s\S]*)<\/main>/)[1]
        const faq = seo.type === 'article' ? findFaq(main) : []
        if (faq.length) seo.jsonLd['@graph'].push(faqSchema(faq, seo.url))
        const dir = join(outDir, pathForPage(page))
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), withSeo(template, seo).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`))
        const md = `# ${seo.title}\n\nURL: ${seo.url}\n\n${toMarkdown(main)}`
        writeFileSync(join(dir, 'index.md'), md + '\n')   // served for Accept: text/markdown (server.js)
        full.push(md)
      }
      writeFileSync(join(outDir, '404.html'), withSeo(template, seoForPage('notfound')).replace('<div id="root"></div>', () => `<div id="root">${renderPage('notfound')}</div>`))
      writeFileSync(join(outDir, 'sitemap.xml'), renderSitemap())
      writeFileSync(join(outDir, 'llms.txt'), renderLlms())
      writeFileSync(join(outDir, 'llms-full.txt'), full.join('\n\n---\n\n') + '\n')
    },
  }
}

// Dev server: /admin → /admin/, so it opens the dashboard and not the site's 404
// (on Hostinger, Apache adds the slash itself because dist/admin/ is a folder)
const adminSlash = () => ({
  name: 'admin-slash',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin' || req.url.startsWith('/admin?')) {
        res.writeHead(301, { Location: req.url.replace('/admin', '/admin/') }).end()
      } else next()
    })
  },
})

// Two entry pages: the site, and the blog dashboard at /admin/ (admin/index.html → dist/admin/index.html)
export default defineConfig({
  plugins: [react(), seoPages(), adminSlash()],
  server: { port: 3000 },
  build: { rollupOptions: { input: { main: fileURLToPath(new URL('./index.html', import.meta.url)), admin: fileURLToPath(new URL('./admin/index.html', import.meta.url)) } } },
})
