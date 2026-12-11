import { createClient } from '@supabase/supabase-js'

// Public project URL and anon (publishable) key. Safe in the browser: row level security
// limits every table and the image bucket to accounts listed in public.admins.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const configured = Boolean(url && key)
export const supabase = configured ? createClient(url, key) : null
export const BUCKET = 'blog-images'
export const MAX_BLOGS = 10

// Calls an edge function and returns its JSON, throwing its error message on failure
export async function callFunction(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (error) {
    let message = error.message
    try { message = (await error.context.json()).error ?? message } catch { /* not JSON */ }
    throw new Error(message)
  }
  return data
}
