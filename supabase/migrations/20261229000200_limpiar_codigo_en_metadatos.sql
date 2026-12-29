-- Supabase Auth reescribe los metadatos después de insertar la cuenta, con lo que
-- recuperaba el código de grupo que validar_registro() había borrado.
-- Ahora también se retira en cada actualización.
create function privado.quitar_codigo_grupo() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.raw_user_meta_data := new.raw_user_meta_data - 'codigo_grupo';
  return new;
end;
$$;
revoke all on function privado.quitar_codigo_grupo() from public, anon, authenticated;

create trigger prefabsim_quitar_codigo before update of raw_user_meta_data on auth.users
  for each row execute function privado.quitar_codigo_grupo();

-- Limpia las cuentas ya creadas; no toca perfiles ni progreso.
update auth.users set raw_user_meta_data = raw_user_meta_data - 'codigo_grupo'
 where raw_user_meta_data ? 'codigo_grupo';
