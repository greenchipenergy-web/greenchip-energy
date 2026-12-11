# Blog dashboard (/admin)

Write blogs with OpenAI (`gpt-6.1-terra`), keep the 10 newest in Supabase, and publish one to the site with a button.

```
/admin (browser)  ──►  Supabase: blogs table + blog-images bucket (10 newest kept)
       │
       ├─ Generate ─►  Edge Function generate-blog  ─►  OpenAI API
       └─ Publish  ─►  Edge Function publish-blog   ─►  GitHub commit on main  ─►  Hostinger deploys
```

Publish writes one commit with:
- `src/blogs/<next number>/<slug>.html`: the article
- `public/images/blog-<slug>.<ext>`: the cover image
- `src/data/blogs.js`: a new first entry (newest first)

Deleting a blog in the dashboard, or losing it to the 10-blog limit, does **not** remove it from the site.

## Secrets: where each key lives

| Key | Where | Public? |
|---|---|---|
| Supabase URL + anon key | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (build env) | Yes, safe in the browser |
| OpenAI API key | Supabase function secret `OPENAI_API_KEY` | **No** |
| GitHub token | Supabase function secret `GITHUB_TOKEN` | **No** |
| Supabase service-role key | Set automatically inside functions | **No** |

This repo is public. Never commit the OpenAI key, the GitHub token or the service-role key.

## One-time setup

### 1. Supabase project
1. Create the project (region: South Asia, Mumbai).
2. **SQL Editor** → paste `supabase/migrations/20261211000000_blog_dashboard.sql` → Run.
3. **Authentication → Sign In / Providers**: keep Email on, turn **off** "Allow new users to sign up".
4. **Authentication → Users → Add user**: create each admin (email + password, tick auto-confirm).
5. **SQL Editor**, once per admin:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```

### 2. GitHub token
GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate:
- Resource owner: `greenchipenergy-web`
- Repository access: **Only select repositories** → `greenchip-energy`
- Permissions: **Contents: Read and write** (nothing else)
- Expiration: set one, and renew it before it ends

### 3. Deploy the functions
```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase secrets set OPENAI_API_KEY=... GITHUB_TOKEN=... GITHUB_REPO=greenchipenergy-web/greenchip-energy GITHUB_BRANCH=main ALLOWED_ORIGIN=https://www.greenchipenergy.com
npx supabase functions deploy generate-blog
npx supabase functions deploy generate-image
npx supabase functions deploy publish-blog
```
Typing the secrets in a terminal keeps them out of the repo. For local testing, set `ALLOWED_ORIGIN=*` (or leave it out).

### 4. Site build env
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` where Hostinger builds the site (its environment variables panel), and in a local `.env` for `npm run dev`. The dashboard is then at `https://www.greenchipenergy.com/admin/` (local: `http://localhost:3000/admin/`).

## Using it
1. **+ New blog** → write a topic (plus keywords/notes if you like) → **Generate draft** (1–3 min).
2. Read and edit the fields and the HTML; use **Preview**. Add a cover image.
3. **Save**. With 10 saved already, it asks before deleting the oldest.
4. **Publish to site** → confirm. The commit link appears; Hostinger deploys it.

## Notes
- Cover image: `generate-image` makes a photo with `gpt-image-2.6-flare` (1536×1024, medium quality); the dashboard draws the title, green curve and contact bar on top (`src/admin/thumbnail.js`) and saves a 1600×900 JPG. Contact details on the cover are set in that file.
- Model: `gpt-6.1-terra` via the OpenAI Responses API, reasoning effort `medium`, strict JSON schema output. About $0.03–0.05 per draft (switch to `gpt-6.2-sol` if quality drops). Change it in `supabase/functions/generate-blog/index.ts`.
- Supabase free plan caps a function call at 150 s. If drafts time out, lower effort to `low` or upgrade the plan.
- Publishing is refused if the slug is already on the site; change the slug and save.
