-- Blog dashboard: drafts written in /admin, published to GitHub by the publish-blog function.
-- Only the 10 newest blogs are kept; saving an 11th deletes the oldest.

-- Who may use the dashboard. Add a row per admin after they sign up (see ADMIN_DASHBOARD.md).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.blogs (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  topic         text,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  meta_title    text not null,
  description   text not null,
  excerpt       text not null,
  keywords      text not null,
  tag           text not null,
  content_html  text not null,
  image_path    text,                    -- object path in the blog-images bucket
  status        text not null default 'draft' check (status in ('draft', 'published')),
  published_at  timestamptz,
  commit_url    text
);

create index if not exists blogs_created_at_idx on public.blogs (created_at desc);

-- Is the signed-in user an admin? security definer so policies can read admins under RLS.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Keep updated_at current
create or replace function public.blogs_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists blogs_touch on public.blogs;
create trigger blogs_touch before update on public.blogs
  for each row execute function public.blogs_touch();

-- Keep only the 10 newest blogs. Supabase does not allow deleting storage objects from SQL,
-- so the dashboard removes images no blog uses after each save (src/admin/Admin.jsx).
create or replace function public.blogs_keep_newest_10()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.blogs
  where id in (select id from public.blogs order by created_at desc offset 10);
  return null;
end $$;

drop trigger if exists blogs_keep_newest_10 on public.blogs;
create trigger blogs_keep_newest_10 after insert on public.blogs
  for each statement execute function public.blogs_keep_newest_10();

-- Row level security: admins only
alter table public.admins enable row level security;
alter table public.blogs  enable row level security;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "admins manage blogs" on public.blogs;
create policy "admins manage blogs" on public.blogs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.admins to authenticated;
grant select, insert, update, delete on public.blogs to authenticated;

-- Private bucket for cover images
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', false)
on conflict (id) do nothing;

drop policy if exists "admins manage blog images" on storage.objects;
create policy "admins manage blog images" on storage.objects
  for all to authenticated
  using (bucket_id = 'blog-images' and public.is_admin())
  with check (bucket_id = 'blog-images' and public.is_admin());
