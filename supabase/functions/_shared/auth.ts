// Shared helpers for the blog dashboard functions.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

export const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

// Returns a service-role client once the caller is a signed-in admin; throws otherwise.
export async function requireAdmin(req: Request): Promise<SupabaseClient> {
  const url = Deno.env.get('SUPABASE_URL')!
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!token) throw new HttpError(401, 'Not signed in')

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
  const { data: { user }, error } = await admin.auth.getUser(token)
  if (error || !user) throw new HttpError(401, 'Not signed in')

  const { data: row } = await admin.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
  if (!row) throw new HttpError(403, 'This account is not an admin')
  return admin
}

// Wraps a handler with CORS preflight and error responses
export const serve = (handler: (req: Request) => Promise<Response>) =>
  Deno.serve(async req => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
    if (req.method !== 'POST') return json({ error: 'Use POST' }, 405)
    try {
      return await handler(req)
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500
      console.error(e)
      return json({ error: e instanceof Error ? e.message : String(e) }, status)
    }
  })
