/* Blog dashboard at /admin. OpenAI drafts posts (generate-blog function), they are saved in
   Supabase (only the 10 newest are kept), and Publish commits one to GitHub (publish-blog). */
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, configured, callFunction, BUCKET, MAX_BLOGS } from './supabase.js'
import { composeThumbnail } from './thumbnail.js'
import tokensCss from '../tokens.css?raw'
import baseCss from '../base.css?raw'
import siteCss from '../index.css?raw'

const EMPTY = { topic: '', slug: '', title: '', meta_title: '', description: '', excerpt: '', keywords: '', tag: '', content_html: '', image_path: null, status: 'draft' }
const FIELDS = ['topic', 'slug', 'title', 'meta_title', 'description', 'excerpt', 'keywords', 'tag', 'content_html']
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SITE = 'www.greenchipenergy.com'
const fmt = d => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const fmtShort = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const wordCount = html => (html ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length

// Blog preview uses the live site's own styles, so it looks like the published page
const PREVIEW_HEAD = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;600&family=Funnel+Sans:wght@400;500;600&display=swap" rel="stylesheet"><style>${tokensCss}${baseCss}${siteCss}body{padding:40px 24px}.article h1{margin-bottom:24px;font-size:clamp(2rem,4vw,2.75rem)}</style>`

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    if (!configured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setIsAdmin(null); return }
    supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)))
  }, [session])

  if (!configured) return <Gate><Alert kind="error">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild. See ADMIN_DASHBOARD.md.</Alert></Gate>
  if (session === undefined) return <Gate><Spinner label="Loading…"/></Gate>
  if (!session) return <Gate><SignIn/></Gate>
  if (isAdmin === null) return <Gate><Spinner label="Checking access…"/></Gate>
  if (!isAdmin) return (
    <Gate>
      <h1 className="gate-title">No access</h1>
      <p className="gate-sub">{session.user.email} is not an admin. Ask the site owner to add it to the admins table.</p>
      <button className="btn btn-ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </Gate>
  )
  return <Dashboard email={session.user.email}/>
}

// Split screen: a photo panel in the brand's forest green, and the sign-in, loading or access card
function Gate({ children }) {
  return (
    <div className="gate">
      <aside className="gate-art" aria-hidden="true">
        <img className="gate-photo" src="/images/site/roofrows.webp" alt="" width="990" height="555"/>
        <div className="gate-art-in">
          <img className="gate-logo" src="/images/GCE___8_-removebg-preview.png" alt="" width="577" height="433"/>
          <div className="gate-pitch">
            <span className="gate-kicker">Blog studio</span>
            <p className="gate-headline">From one topic to a published guide.</p>
            <ol className="gate-steps">
              <li><b>01</b>Name a topic</li>
              <li><b>02</b>AI writes the article, SEO and cover</li>
              <li><b>03</b>Review and publish to the site</li>
            </ol>
          </div>
          <span className="gate-foot">{SITE}</span>
        </div>
      </aside>
      <main className="gate-main">
        <div className="gate-card">
          <div className="gate-brand"><img src="/images/logo1.png" alt="GreenChip Energy" width="593" height="421"/><span>Blog studio</span></div>
          {children}
        </div>
        <p className="gate-legal">Admins only · Protected by Supabase sign-in</p>
      </main>
    </div>
  )
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message === 'Invalid login credentials' ? 'That email and password do not match. Try again.' : error.message)
    setBusy(false)
  }
  return (
    <form className="stack gate-form" onSubmit={submit}>
      <div>
        <h1 className="gate-title">Welcome back</h1>
        <p className="gate-sub">Sign in to write, review and publish blogs for {SITE}.</p>
      </div>
      <Field label="Email"><input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" placeholder="you@greenchipenergy.com" autoFocus/></Field>
      <Field label="Password">
        <span className="pw">
          <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password"/>
          <button type="button" className="pw-toggle" onClick={() => setShow(v => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}><Icon name={show ? 'eyeOff' : 'eye'}/></button>
        </span>
      </Field>
      {error && <Alert kind="error">{error}</Alert>}
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? <><span className="spin"/>Signing in…</> : <>Sign in<Icon name="arrow"/></>}</button>
    </form>
  )
}

function Dashboard({ email }) {
  const [blogs, setBlogs] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [selected, setSelected] = useState(null)   // blog id, 'new', or null
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('blogs').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message); else setBlogs(data)
    setLoaded(true)
    return data ?? []
  }, [])
  useEffect(() => { load() }, [load])

  const current = selected === 'new' ? EMPTY : blogs.find(b => b.id === selected)
  const full = blogs.length >= MAX_BLOGS

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand"><img src="/images/logo1.png" alt="GreenChip Energy" width="593" height="421"/><span>Blog studio</span></div>
        <div className="topbar-user">
          <span className="avatar" aria-hidden="true">{email[0]?.toUpperCase()}</span>
          <span className="topbar-email">{email}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="sidebar-head">
            <h2>Blogs</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setSelected('new')}><Icon name="plus"/>New blog</button>
          </div>
          <div className="capacity">
            <div className="capacity-row"><span>Saved</span><b className="num">{blogs.length} / {MAX_BLOGS}</b></div>
            <div className="meter" aria-hidden="true"><span style={{ width: `${Math.min(100, blogs.length / MAX_BLOGS * 100)}%` }} className={full ? 'full' : ''}/></div>
            <p>{full ? 'Full. Saving a new blog deletes the oldest one.' : 'Only the 10 newest blogs are kept.'}</p>
          </div>
          {error && <Alert kind="error">{error}</Alert>}
          {loaded && !blogs.length && <p className="sidebar-empty">No blogs yet. Start with <b>New blog</b>.</p>}
          <ul className="blog-list">
            {selected === 'new' && (
              <li><button className="blog-item on"><span className="blog-item-title">Untitled blog</span><span className="blog-item-meta"><Status value="new"/></span></button></li>
            )}
            {blogs.map(b => (
              <li key={b.id}>
                <button className={`blog-item ${selected === b.id ? 'on' : ''}`} onClick={() => setSelected(b.id)}>
                  <span className="blog-item-title">{b.title}</span>
                  <span className="blog-item-meta">
                    <Status value={b.status}/>
                    {b.tag && <span className="blog-item-tag">{b.tag}</span>}
                    <span className="blog-item-date">{fmtShort(b.created_at)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="main">
          {current
            ? <Editor key={selected} blog={current} blogs={blogs} onSaved={async id => { await load(); setSelected(id) }} onDeleted={async () => { await load(); setSelected(null) }}/>
            : (
              <div className="empty">
                <div className="empty-icon"><Icon name="spark"/></div>
                <h1>Write your next blog</h1>
                <p>Give the AI writer a topic. It drafts the article, title and SEO fields in 1–3 minutes. You review, add a cover image, save, then publish.</p>
                <button className="btn btn-primary" onClick={() => setSelected('new')}><Icon name="plus"/>New blog</button>
              </div>
            )}
        </main>
      </div>
    </div>
  )
}

function Editor({ blog, blogs, onSaved, onDeleted }) {
  const [form, setForm] = useState(blog)
  const [image, setImage] = useState(null)          // File chosen but not uploaded yet
  const [imageUrl, setImageUrl] = useState(null)
  const [busy, setBusy] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [brief, setBrief] = useState({ keywords: '', notes: '' })
  const [tab, setTab] = useState('preview')
  const [rev, setRev] = useState(0)                 // bumped when the AI replaces the article, so the editor reloads it
  const [phase, setPhase] = useState('')            // what the AI is doing right now, shown while busy
  const [photo, setPhoto] = useState(null)          // { b64, title }: last AI photo, to redraw the cover title for free
  const [editMeta, setEditMeta] = useState(false)

  const isNew = !blog.id
  const published = blog.status === 'published'
  const dirty = Boolean(image) || FIELDS.some(f => (form[f] ?? '') !== (blog[f] ?? ''))
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))
  const words = wordCount(form.content_html)
  const hasDraft = Boolean(form.content_html?.trim())

  useEffect(() => {
    if (image) { const u = URL.createObjectURL(image); setImageUrl(u); return () => URL.revokeObjectURL(u) }
    if (!blog.image_path) { setImageUrl(null); return }
    supabase.storage.from(BUCKET).createSignedUrl(blog.image_path, 3600).then(({ data }) => setImageUrl(data?.signedUrl ?? null))
  }, [image, blog.image_path])

  // Seconds counter while the AI writes, so a 2-minute wait doesn't look stuck
  useEffect(() => {
    if (busy !== 'generate' && busy !== 'image') return
    setElapsed(0)
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [busy, phase])

  const run = (label, fn) => async () => {
    setBusy(label); setError(''); setNotice('')
    try { await fn() } catch (e) { setError(e.message) }
    setBusy('')
  }

  // AI photo plus the house template (title, curve, contact bar) drawn on top
  const makeCover = async (prompt, title) => {
    const { b64 } = await callFunction('generate-image', { prompt, title })
    setImage(await composeThumbnail({ photoB64: b64, title }))
    setPhoto({ b64, title })
  }

  const generate = run('generate', async () => {
    if (!form.topic.trim()) throw new Error('Write a topic first')
    if (dirty && form.content_html && !confirm('Replace the current draft with a new AI draft?')) return
    setPhase('Writing the article, title and SEO fields')
    const draft = await callFunction('generate-blog', { topic: form.topic, keywords: brief.keywords, tag: form.tag, notes: brief.notes })
    setForm(f => ({ ...f, ...draft }))
    setRev(r => r + 1)
    setTab('preview')
    setPhase('Creating the cover image')
    try {
      await makeCover(draft.image_prompt, draft.title)
      setNotice('Draft and cover ready. Read it through, then save.')
    } catch (e) {
      setError(`The article is ready, but the cover image failed: ${e.message}. Use "New image" to try again.`)
    }
  })

  const newImage = run('image', async () => {
    if (!form.title.trim()) throw new Error('The blog needs a title first')
    setPhase('Creating the cover image')
    await makeCover(form.image_prompt, form.title)
  })

  // Redraws the cover with the edited title on the same photo (no AI cost)
  const retitleCover = run('image', async () => {
    setImage(await composeThumbnail({ photoB64: photo.b64, title: form.title }))
    setPhoto(p => ({ ...p, title: form.title }))
  })

  const save = run('save', async () => {
    const slug = form.slug.trim().toLowerCase()
    if (!SLUG_RE.test(slug)) throw new Error('Slug: use lowercase letters, numbers and single hyphens')
    for (const f of ['title', 'meta_title', 'description', 'excerpt', 'keywords', 'tag', 'content_html'])
      if (!String(form[f] ?? '').trim()) throw new Error(`Fill in ${f.replace('_', ' ')}`)

    if (isNew && blogs.length >= MAX_BLOGS) {
      const oldest = blogs[blogs.length - 1]
      if (!confirm(`You already have ${MAX_BLOGS} blogs. Saving deletes the oldest: "${oldest.title}" (${oldest.status}). Continue?`)) return
    }

    let image_path = form.image_path
    if (image) {
      const ext = image.name.split('.').pop().toLowerCase()
      image_path = `${crypto.randomUUID()}.${ext}`
      const { error } = await supabase.storage.from(BUCKET).upload(image_path, image, { contentType: image.type })
      if (error) throw error
    }

    const row = { ...Object.fromEntries(FIELDS.map(f => [f, form[f]])), slug, image_path }
    const { data, error } = isNew
      ? await supabase.from('blogs').insert(row).select().single()
      : await supabase.from('blogs').update(row).eq('id', blog.id).select().single()
    if (error) throw new Error(error.code === '23505' ? 'Another saved blog already uses this slug' : error.message)

    await removeUnusedImages()
    setImage(null)
    await onSaved(data.id)
  })

  const publish = run('publish', async () => {
    if (!confirm(`Publish "${blog.title}" to the live site? This pushes a commit to GitHub, and Hostinger deploys it.`)) return
    const { commit_url } = await callFunction('publish-blog', { id: blog.id })
    await onSaved(blog.id)
    setNotice(`Published. Commit: ${commit_url}`)
  })

  const remove = run('delete', async () => {
    const note = published ? ' It stays on the live site; this only removes it from the dashboard.' : ''
    if (!confirm(`Delete "${blog.title}" from the dashboard?${note}`)) return
    const { error } = await supabase.from('blogs').delete().eq('id', blog.id)
    if (error) throw error
    await removeUnusedImages()
    await onDeleted()
  })

  const locked = published || Boolean(busy)
  const checks = [
    ['Title', Boolean(form.title.trim())],
    ['Valid slug', SLUG_RE.test(form.slug.trim())],
    ['Meta title up to 60 characters', form.meta_title.trim().length > 0 && form.meta_title.length <= 60],
    ['Description 140–160 characters', form.description.length >= 140 && form.description.length <= 160],
    ['Excerpt and keywords', Boolean(form.excerpt.trim() && form.keywords.trim())],
    ['Cover image', Boolean(image || form.image_path)],
    ['Article of 1,000+ words', words >= 1000],
  ]
  const passed = checks.filter(c => c[1]).length
  const saveState = published ? 'Published' : isNew ? 'Not saved yet' : dirty ? 'Unsaved changes' : 'All changes saved'

  return (
    <div className="editor">
      <div className="editor-head">
        <div>
          <p className="eyebrow">{isNew ? 'New blog' : <>Created {fmt(blog.created_at)}</>}</p>
          <h1>{form.title || 'Untitled blog'}</h1>
        </div>
        <Status value={isNew ? 'new' : blog.status} large/>
      </div>

      {published && (
        <Alert kind="info">
          Published {fmt(blog.published_at)}. Published blogs can't be edited here.
          {blog.commit_url && <> <a href={blog.commit_url} target="_blank" rel="noreferrer">View commit <Icon name="external"/></a></>}
        </Alert>
      )}

      <div className="editor-grid">
        <div className="editor-main">
          {!published && <fieldset className={`panel panel-ai ${busy === 'generate' ? 'is-working' : ''}`} disabled={locked}>
            <div className="panel-head">
              <span className="panel-icon"><Icon name="spark"/></span>
              <div><h2>AI writer</h2><p>Give a topic. The AI writes the article, title, SEO fields and cover image.</p></div>
            </div>
            <Field label="Topic"><input value={form.topic ?? ''} onChange={set('topic')} placeholder="e.g. Rooftop solar for factories in Telangana"/></Field>
            <div className="grid2">
              <Field label="Target keywords" optional><input value={brief.keywords} onChange={e => setBrief(b => ({ ...b, keywords: e.target.value }))} placeholder="rooftop solar Hyderabad, factory solar cost"/></Field>
              <Field label="Tag" optional><input value={form.tag} onChange={set('tag')} placeholder="Local Guide"/></Field>
            </div>
            <Field label="Notes" optional><textarea rows={3} value={brief.notes} onChange={e => setBrief(b => ({ ...b, notes: e.target.value }))} placeholder="Points to cover, audience, facts to include"/></Field>
            <div className="panel-foot">
              <button className="btn btn-primary" onClick={generate} disabled={locked}>
                {busy === 'generate' ? <><span className="spin"/>{phase === 'Creating the cover image' ? 'Making image…' : 'Writing…'} {elapsed}s</> : <><Icon name="spark"/>{hasDraft ? 'Write a new draft' : 'Generate blog'}</>}
              </button>
              {busy === 'generate' && <span className="muted">Usually 2–4 minutes. Keep this tab open.</span>}
            </div>
          </fieldset>}

          {!hasDraft && busy !== 'generate' && (
            <section className="panel ai-will">
              <h2>What the AI writes for you</h2>
              <ul>
                <li><Icon name="check"/>The full article, about 1,500–2,200 words, with a quick answer and FAQs</li>
                <li><Icon name="check"/>Title, URL slug, tag and excerpt for the blog list</li>
                <li><Icon name="check"/>Meta title, meta description and keywords for Google</li>
                <li><Icon name="check"/>A cover image in the GreenChip style, with the title and contact bar</li>
              </ul>
              <p className="muted">Write a topic above and press Generate. You review, save, then publish.</p>
            </section>
          )}

          {(hasDraft || busy === 'generate') && <>
          <section className="panel">
            <div className="panel-head">
              <div><h2>Cover image <AiTag/></h2><p>1600×900 JPG in the house style.</p></div>
              {!published && hasDraft && (
                <div className="panel-actions">
                  {photo && photo.title !== form.title && <button type="button" className="btn btn-ghost btn-sm" onClick={retitleCover} disabled={Boolean(busy)}>Update title on image</button>}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={newImage} disabled={Boolean(busy)}><Icon name="spark"/>New image</button>
                </div>
              )}
            </div>
            {busy === 'generate' || busy === 'image'
              ? <div className="writing cover-wait">{phase === 'Creating the cover image' || busy === 'image' ? <><span className="spin spin-lg"/><b>Creating the cover image</b><small>{elapsed}s · usually under a minute</small></> : <small className="muted">The cover is made after the article.</small>}</div>
              : imageUrl
                ? <img className="cover-img" src={imageUrl} alt="Cover image"/>
                : <div className="writing muted cover-wait"><p>No cover yet. Press <b>New image</b>.</p></div>}
            {!published && hasDraft && (
              <label className="upload-own">
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { setImage(e.target.files[0] ?? null); setPhoto(null) }} disabled={Boolean(busy)}/>
                Or upload your own image
              </label>
            )}
          </section>

          <section className="panel panel-article">
            <div className="panel-head">
              <div><h2>Article <AiTag/></h2><p className="num">{words.toLocaleString('en-IN')} words</p></div>
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'preview'} className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>Preview</button>
                {!locked && <button type="button" role="tab" aria-selected={tab === 'edit'} className={tab === 'edit' ? 'on' : ''} onClick={() => setTab('edit')}>Edit text</button>}
              </div>
            </div>
            {busy === 'generate' && phase !== 'Creating the cover image'
              ? <div className="writing"><span className="spin spin-lg"/><b>{phase}</b><small>{elapsed}s · usually 1–3 minutes</small></div>
              : tab === 'preview'
                ? <iframe className="preview" title="Article preview" sandbox="" srcDoc={`${PREVIEW_HEAD}<main class="article blog-prose">${form.content_html}</main>`}/>
                : <ArticleEditor key={rev} html={form.content_html} onChange={html => setForm(f => ({ ...f, content_html: html }))}/>}
          </section>

          {hasDraft && (
          <fieldset className="panel" disabled={locked}>
            <div className="panel-head">
              <div><h2>Title, URL and SEO <AiTag/></h2><p>Filled in by the AI. Edit only if something needs fixing.</p></div>
              {!published && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditMeta(v => !v)}>{editMeta ? 'Done' : 'Edit'}</button>}
            </div>
            {editMeta ? <>
              <Field label="Title" hint="A colon splits the headline and subtitle on the cover"><input className="input-lg" value={form.title} onChange={set('title')}/></Field>
              <div className="grid2">
                <Field label="Slug" hint={<>{SITE}/blogs/<b>{form.slug || '…'}</b>/</>} invalid={form.slug && !SLUG_RE.test(form.slug.trim())}>
                  <input value={form.slug} onChange={set('slug')} spellCheck={false}/>
                </Field>
                <Field label="Tag"><input value={form.tag} onChange={set('tag')}/></Field>
              </div>
              <Field label="Excerpt" hint="1–2 sentences for the blog list"><textarea rows={2} value={form.excerpt} onChange={set('excerpt')}/></Field>
              <Field label="Meta title" counter={<Count value={form.meta_title} max={60}/>}><input value={form.meta_title} onChange={set('meta_title')}/></Field>
              <Field label="Meta description" counter={<Count value={form.description} min={140} max={160}/>}><textarea rows={3} value={form.description} onChange={set('description')}/></Field>
              <Field label="Keywords" hint="Comma-separated"><input value={form.keywords} onChange={set('keywords')}/></Field>
            </> : (
              <dl className="meta-list">
                <div><dt>Title</dt><dd className="meta-title">{form.title}</dd></div>
                <div><dt>URL</dt><dd>{SITE}/blogs/<b>{form.slug}</b>/</dd></div>
                <div><dt>Tag</dt><dd>{form.tag}</dd></div>
                <div><dt>Excerpt</dt><dd>{form.excerpt}</dd></div>
                <div><dt>Meta title</dt><dd>{form.meta_title} <Count value={form.meta_title} max={60}/></dd></div>
                <div><dt>Description</dt><dd>{form.description} <Count value={form.description} min={140} max={160}/></dd></div>
                <div><dt>Keywords</dt><dd>{form.keywords}</dd></div>
              </dl>
            )}
          </fieldset>
          )}
          </>}
        </div>

        <aside className="editor-side">
          <div className="panel side-card">
            <p className={`save-state ${dirty && !published ? 'dirty' : ''}`}><span className="dot"/>{saveState}</p>
            {error && <Alert kind="error">{error}</Alert>}
            {notice && <Alert kind="success">{notice}</Alert>}
            {!published && (
              <button className="btn btn-primary btn-block" onClick={save} disabled={Boolean(busy) || !dirty}>
                {busy === 'save' ? <><span className="spin"/>Saving…</> : 'Save'}
              </button>
            )}
            {!isNew && !published && (
              <>
                <button className="btn btn-dark btn-block" onClick={publish} disabled={Boolean(busy) || dirty || !blog.image_path}>
                  {busy === 'publish' ? <><span className="spin"/>Publishing…</> : <><Icon name="upload"/>Publish to site</>}
                </button>
                {(dirty || !blog.image_path) && <p className="side-hint">{dirty ? 'Save your changes before publishing.' : 'Save the blog with its cover image before publishing.'}</p>}
              </>
            )}
            {!isNew && <button className="btn btn-danger-text btn-block" onClick={remove} disabled={Boolean(busy)}>Delete from dashboard</button>}
          </div>

          {!published && <div className="panel side-card">
            <div className="side-title"><h3>Ready to publish</h3><span className="num">{passed}/{checks.length}</span></div>
            <ul className="checklist">
              {checks.map(([label, ok]) => <li key={label} className={ok ? 'ok' : ''}><Icon name={ok ? 'check' : 'circle'}/>{label}</li>)}
            </ul>
          </div>}

          <div className="panel side-card">
            <div className="side-title"><h3>Google preview</h3></div>
            <div className="serp">
              <span className="serp-url">{SITE} › blogs › {form.slug || '…'}</span>
              <span className="serp-title">{form.meta_title || form.title || 'Meta title'}</span>
              <span className="serp-desc">{form.description || 'The meta description appears here.'}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

const AiTag = () => <span className="ai-tag"><Icon name="spark"/>AI</span>

// Edit the article like a document: click into the text and type. No HTML needed.
// The text sits in an iframe with the site's own styles, so it looks as it will when published.
const EDIT_HEAD = `${PREVIEW_HEAD}<style>
  main[contenteditable]{outline:none;min-height:600px;caret-color:#14663a}
  main[contenteditable] :is(p,li,h2,h3,td,th):hover{box-shadow:inset 3px 0 0 #cfe3d6}
  main[contenteditable] a{cursor:text}
</style>`
const TOOLS = [
  ['Heading', 'formatBlock', 'h2'], ['Subheading', 'formatBlock', 'h3'], ['Paragraph', 'formatBlock', 'p'],
  ['Bold', 'bold'], ['Bullet list', 'insertUnorderedList'], ['Numbered list', 'insertOrderedList'],
  ['Link', 'link'], ['Remove link', 'unlink'], ['Undo', 'undo'], ['Redo', 'redo'],
]

// Keeps the HTML the site expects: no inline styles, spans, fonts or stray divs from typing and pasting
function cleanHtml(root) {
  const node = root.cloneNode(true)
  node.querySelectorAll('[style]').forEach(el => el.removeAttribute('style'))
  node.querySelectorAll('span, font').forEach(el => el.replaceWith(...el.childNodes))
  node.querySelectorAll('b').forEach(el => { const s = document.createElement('strong'); s.append(...el.childNodes); el.replaceWith(s) })
  node.querySelectorAll('div').forEach(el => { const p = document.createElement('p'); p.append(...el.childNodes); el.replaceWith(p) })
  node.querySelectorAll('p, li, h2, h3').forEach(el => { if (!el.textContent.trim() && !el.querySelector('img')) el.remove() })
  return node.innerHTML.trim()
}

function ArticleEditor({ html, onChange }) {
  const frame = useRef(null)
  const [srcDoc] = useState(() => `${EDIT_HEAD}<main class="article blog-prose" contenteditable="true" spellcheck="true">${html}</main>`)
  const main = () => frame.current?.contentDocument?.querySelector('main')

  const onLoad = () => {
    const doc = frame.current.contentDocument
    doc.execCommand('defaultParagraphSeparator', false, 'p')
    doc.execCommand('styleWithCSS', false, false)
    const el = doc.querySelector('main')
    el.addEventListener('input', () => onChange(cleanHtml(el)))
    // Pasted text comes in as plain text, so Word or web formatting does not break the page
    el.addEventListener('paste', e => {
      e.preventDefault()
      doc.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
    })
    el.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault() })
  }

  const apply = (cmd, arg) => {
    const doc = frame.current.contentDocument
    main()?.focus()
    if (cmd === 'link') {
      const url = prompt('Link address (for example https://www.greenchipenergy.com/contact/)')
      if (!url) return
      doc.execCommand('createLink', false, url)
    } else doc.execCommand(cmd, false, arg ? `<${arg}>` : null)
    onChange(cleanHtml(main()))
  }

  return (
    <div className="editor">
      <div className="editor-bar" role="toolbar" aria-label="Formatting">
        {TOOLS.map(([label, cmd, arg]) => (
          <button key={label} type="button" onMouseDown={e => e.preventDefault()} onClick={() => apply(cmd, arg)}>{label}</button>
        ))}
      </div>
      <p className="editor-hint">Click anywhere in the article and type. Select text, then use the buttons above. Changes are kept when you press <b>Save</b>.</p>
      <iframe ref={frame} className="preview preview-edit" title="Edit article" sandbox="allow-same-origin" srcDoc={srcDoc} onLoad={onLoad}/>
    </div>
  )
}

function Field({ label, optional, hint, counter, invalid, children }) {
  return (
    <label className={`field ${invalid ? 'invalid' : ''}`}>
      <span className="field-label">{label}{optional && <em>Optional</em>}{counter}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

function Count({ value, min = 0, max }) {
  const n = value?.length ?? 0
  const state = n > max ? 'over' : n && n >= min ? 'ok' : ''
  return <span className={`count num ${state}`}>{n}/{max}</span>
}

function Status({ value, large }) {
  const label = { new: 'New', draft: 'Draft', published: 'Published' }[value] ?? value
  return <span className={`status status-${value} ${large ? 'status-lg' : ''}`}><span className="dot"/>{label}</span>
}

function Alert({ kind, children }) {
  return <div className={`alert alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
}

function Spinner({ label }) {
  return <p className="gate-loading"><span className="spin"/>{label}</p>
}

const ICONS = {
  plus: 'M12 5v14M5 12h14',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z',
  check: 'M20 6L9 17l-5-5',
  circle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  image: 'M4 5h16v14H4zM4 15l4-4 5 5M13 13l2-2 5 5M15 9.5a1.5 1.5 0 1 0 0-.01',
  upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
}
function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]}/></svg>
}

// Deletes images in the bucket that no saved blog points to (left by edits and by the 10-blog limit)
async function removeUnusedImages() {
  const [{ data: files }, { data: rows }] = await Promise.all([
    supabase.storage.from(BUCKET).list('', { limit: 1000 }),
    supabase.from('blogs').select('image_path'),
  ])
  if (!files || !rows) return
  const used = new Set(rows.map(r => r.image_path))
  const unused = files.map(f => f.name).filter(n => !used.has(n) && !n.startsWith('.'))
  if (unused.length) await supabase.storage.from(BUCKET).remove(unused)
}
