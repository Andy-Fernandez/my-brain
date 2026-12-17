create table public.encrypted_vaults (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  verifier jsonb not null,
  constraint vault_verifier_shape check (
    jsonb_typeof(verifier) = 'object'
    and verifier ?& array['version', 'iv', 'ciphertext']
    and verifier - array['version', 'iv', 'ciphertext'] = '{}'::jsonb
    and verifier->'version' = '1'::jsonb
    and jsonb_typeof(verifier->'iv') = 'string'
    and verifier->>'iv' ~ '^[A-Za-z0-9_-]{16}$'
    and jsonb_typeof(verifier->'ciphertext') = 'string'
    and verifier->>'ciphertext' ~ '^[A-Za-z0-9_-]{23,}$'
  )
);

create table public.encrypted_ideas (
  owner_id uuid not null references public.encrypted_vaults (owner_id) on delete cascade,
  id uuid not null,
  revision integer not null check (revision > 0),
  sealed jsonb not null,
  primary key (owner_id, id),
  constraint idea_sealed_shape check (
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

alter table public.encrypted_vaults enable row level security;
alter table public.encrypted_ideas enable row level security;

revoke all on table public.encrypted_vaults, public.encrypted_ideas
  from public, anon, authenticated, service_role;

grant select, insert on table public.encrypted_vaults to authenticated;
grant select, insert, delete on table public.encrypted_ideas to authenticated;
grant update (revision, sealed) on table public.encrypted_ideas to authenticated;

create policy "Select own vault"
  on public.encrypted_vaults for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Create own vault"
  on public.encrypted_vaults for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Select own ideas"
  on public.encrypted_ideas for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Create own ideas"
  on public.encrypted_ideas for insert to authenticated
  with check (owner_id = (select auth.uid()) and revision = 1);

create policy "Update own ideas"
  on public.encrypted_ideas for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Delete own ideas"
  on public.encrypted_ideas for delete to authenticated
  using (owner_id = (select auth.uid()));
