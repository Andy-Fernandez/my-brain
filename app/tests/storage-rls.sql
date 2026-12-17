-- Solo para una instancia vacía y desechable de PostgreSQL, sin Supabase.
-- Ejecutar con psql -X -f tests/storage-rls.sql. La transacción se revierte entera.
\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select current_setting('request.jwt.claim.sub', true)::uuid
$$;
grant usage on schema auth to authenticated;

\ir ../supabase/migrations/202612170001_private_ideas.sql
\ir ../supabase/migrations/202612170002_private_goals.sql

insert into auth.users (id) values
  ('10000000-0000-4000-8000-000000000001'), ('20000000-0000-4000-8000-000000000002');
insert into public.encrypted_vaults
  select id, '{"version":1,"iv":"AAAAAAAAAAAAAAAA","ciphertext":"AAAAAAAAAAAAAAAAAAAAAAAA"}'::jsonb
  from auth.users;

set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
insert into public.encrypted_goals select owner_id, 1, verifier from public.encrypted_vaults;
do $$
begin
  if (select count(*) from public.encrypted_goals) <> 1 then raise exception 'Falta el tablero'; end if;
  update public.encrypted_goals set revision = 2 where revision = 1;
  if not found then raise exception 'No se pudo guardar la segunda revisión'; end if;
  update public.encrypted_goals set revision = 2 where revision = 1;
  if found then raise exception 'Se sobrescribió una revisión posterior'; end if;
  begin
    update public.encrypted_goals set revision = 4;
    raise exception 'Se omitió una revisión';
  exception when check_violation then null;
  end;
  begin
    update public.encrypted_goals set revision = 3, sealed = '{"title":"texto sin cifrar"}';
    raise exception 'Se aceptó contenido sin cifrar';
  exception when check_violation then null;
  end;
end $$;

set local request.jwt.claim.sub = '20000000-0000-4000-8000-000000000002';
do $$
begin
  if exists (select from public.encrypted_goals) then raise exception 'Lectura ajena'; end if;
  update public.encrypted_goals set revision = 3;
  if found then raise exception 'Escritura ajena'; end if;
  begin
    insert into public.encrypted_goals
      select '10000000-0000-4000-8000-000000000001', 1, verifier from public.encrypted_vaults;
    raise exception 'Alta ajena';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.encrypted_goals select owner_id, 2, verifier from public.encrypted_vaults;
    raise exception 'Revisión inicial incorrecta';
  exception when insufficient_privilege then null;
  end;
  insert into public.encrypted_goals select owner_id, 1, verifier from public.encrypted_vaults;
  if (select count(*) from public.encrypted_goals) <> 1 then raise exception 'Fallo de aislamiento'; end if;
end $$;

set local role anon;
do $$
begin
  begin
    perform * from public.encrypted_goals;
    raise exception 'Acceso sin sesión';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
