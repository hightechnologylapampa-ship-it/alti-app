-- Ingreso con Google: tomar el nombre de la cuenta de Google para el perfil.
-- Google manda `full_name` / `name` en raw_user_meta_data; el email manda `display_name` (o nada).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'display_name', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      split_part(new.email, '@', 1)
    )
  );
  perform _add_points(new.id, 50, 'registro', null);
  return new;
end $$;
