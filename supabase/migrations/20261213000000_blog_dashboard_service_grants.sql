-- The edge functions use the service_role key. This project does not grant table
-- privileges to service_role by default, so the admin check (admins) and publishing
-- (blogs) failed with "This account is not an admin".
grant select on public.admins to service_role;
grant select, update on public.blogs to service_role;
