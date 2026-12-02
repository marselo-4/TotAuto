-- Página /inauguracion: coche con el que viene el asistente y recuento público de apuntados.

-- Opcional: «¿con qué coche vienes?», para preparar el lineup (lo revisa Tot Auto, no se publica solo).
alter table public.waitlist
  add column car text check (car is null or char_length(car) <= 120);

-- La tabla no se puede leer con la clave publicable. Esta función solo devuelve cuántos hay,
-- nunca datos personales; la web le suma la base y lo enseña redondeado a decenas.
create or replace function public.waitlist_count()
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::integer from public.waitlist;
$$;

revoke execute on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon, authenticated;
