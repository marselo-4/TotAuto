-- Todo el equipo ve todos los leads.
-- "Equipo" es una marca en el perfil y no "cualquier usuario con sesión": el registro por email de
-- Supabase puede estar abierto y los leads llevan datos personales de clientes.

alter table public.profiles add column team boolean not null default false;

-- Los usuarios que ya existen son del equipo. Uno nuevo se activa a mano: team = true.
update public.profiles set team = true;

-- Que nadie pueda marcarse a sí mismo como equipo (ni cambiar su rol).
revoke update on public.profiles from anon, authenticated;
grant update (full_name, company) on public.profiles to authenticated;

drop policy "leads: admin or assignee read" on public.leads;
create policy "leads: team read" on public.leads
  for select to authenticated
  using (public.is_admin() or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.team));

-- Cambiar estado y asignar sigue igual: el admin cualquiera, el resto solo los suyos.
