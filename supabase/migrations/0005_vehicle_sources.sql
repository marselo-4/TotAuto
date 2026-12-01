-- Datos de origen de los coches "bajo pedido" fuera de `vehicles`.
-- `vehicles` tiene lectura pública de las filas publicadas y esa lectura alcanza a todas las columnas:
-- con el precio anunciado en Alemania y el enlace al anuncio, cualquiera podía calcular el honorario
-- incluido en el precio cerrado. Pasan a una tabla que solo leen el dueño del coche y el administrador.

create table public.vehicle_sources (
  vehicle_id uuid primary key references public.vehicles (id) on delete cascade,
  source_url text,          -- anuncio de origen (mobile.de, AutoScout24…)
  source_price_eur int,     -- precio anunciado en origen
  market_price_eur int,     -- venta estimada en España según ImportRadar
  updated_at timestamptz not null default now()
);

insert into public.vehicle_sources (vehicle_id, source_url, source_price_eur, market_price_eur)
select id, source_url, source_price_eur, market_price_eur
from public.vehicles
where source_url is not null or source_price_eur is not null or market_price_eur is not null;

alter table public.vehicles
  drop column source_url,
  drop column source_price_eur,
  drop column market_price_eur;

alter table public.vehicle_sources enable row level security;

-- Sin política de lectura pública: ni anónimos ni usuarios ajenos al coche.
create policy "vehicle_sources: owner or admin all" on public.vehicle_sources
  for all
  using (exists (select 1 from public.vehicles v where v.id = vehicle_id and (v.owner_id = (select auth.uid()) or public.is_admin())))
  with check (exists (select 1 from public.vehicles v where v.id = vehicle_id and (v.owner_id = (select auth.uid()) or public.is_admin())));

revoke all on public.vehicle_sources from anon;
