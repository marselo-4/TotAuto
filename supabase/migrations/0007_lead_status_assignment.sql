-- Seguimiento de leads: estado del proceso y usuario asignado.

create type public.lead_status as enum (
  'pendiente', 'en_conversacion', 'visita', 'pedido', 'transporte', 'matriculacion', 'entregado', 'descartado'
);

alter table public.leads
  add column status public.lead_status not null default 'pendiente',
  add column assigned_to uuid references public.profiles (id) on delete set null;

create index leads_assigned_idx on public.leads (assigned_to);

-- Cada usuario ve los leads que tiene asignados; el admin sigue viéndolos todos.
drop policy "leads: admin read" on public.leads;
create policy "leads: admin or assignee read" on public.leads
  for select to authenticated using (public.is_admin() or assigned_to = (select auth.uid()));

-- El asignado puede mover el estado, pero no pasar el lead a otro: eso solo el admin (with check).
create policy "leads: admin or assignee update" on public.leads
  for update to authenticated
  using (public.is_admin() or assigned_to = (select auth.uid()))
  with check (public.is_admin() or assigned_to = (select auth.uid()));

-- Desde el panel solo se tocan estas dos columnas: los datos que dejó el cliente no se editan.
revoke insert, update, delete on public.leads from anon, authenticated;
grant update (status, assigned_to) on public.leads to authenticated;
