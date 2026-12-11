-- Hardening from the Supabase security advisor after 20261211000000_blog_dashboard.sql.

-- Fix the search path of the updated_at trigger function.
alter function public.blogs_touch() set search_path = public;

-- Trigger functions are never called over the API. Triggers still fire without EXECUTE.
revoke execute on function public.blogs_keep_newest_10() from public, anon, authenticated;
revoke execute on function public.blogs_touch() from public, anon, authenticated;

-- is_admin() is used by RLS policies for signed-in users only.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
