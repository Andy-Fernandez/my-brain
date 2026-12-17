-- A single encrypted document keeps the primary selection and each goal's
-- steps, stories and completion in the same transaction.
create table public.encrypted_goals (
  owner_id uuid primary key references public.encrypted_vaults (owner_id) on delete cascade,
  revision integer not null check (revision > 0),
  sealed jsonb not null,
  constraint goals_sealed_shape check (
    jsonb_typeof(sealed) = 'object'
    and sealed ?& array['version', 'iv', 'ciphertext']
    and sealed - array['version', 'iv', 'ciphertext'] = '{}'::jsonb
    and sealed->'version' = '1'::jsonb
    and jsonb_typeof(sealed->'iv') = 'string'
    and sealed->>'iv' ~ '^[A-Za-z0-9_-]{16}$'
    and jsonb_typeof(sealed->'ciphertext') = 'string'
    and sealed->>'ciphertext' ~ '^[A-Za-z0-9_-]{23,}$'
  )
);

alter table public.encrypted_goals enable row level security;
revoke all on table public.encrypted_goals from public, anon, authenticated, service_role;
grant select, insert on table public.encrypted_goals to authenticated;
grant update (revision, sealed) on table public.encrypted_goals to authenticated;

create policy "Select own goals"
  on public.encrypted_goals for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Create own goals"
  on public.encrypted_goals for insert to authenticated
  with check (owner_id = (select auth.uid()) and revision = 1);

create policy "Update own goals"
  on public.encrypted_goals for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- No client can bypass optimistic concurrency by reusing or skipping a revision.
create function public.check_goals_revision() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.revision <> old.revision + 1 then
    raise exception 'Invalid goals revision' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_goals_revision() from public, anon, authenticated, service_role;

create trigger check_goals_revision
before update on public.encrypted_goals
for each row execute function public.check_goals_revision();
