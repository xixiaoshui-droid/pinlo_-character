-- Paste this into Supabase SQL Editor to create the roles table and RLS policies.

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  system_prompt text not null default '',
  created_at timestamptz not null default now()
);

alter table public.roles enable row level security;

create policy "Users can select own roles"
  on public.roles for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can insert own roles"
  on public.roles for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update own roles"
  on public.roles for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can delete own roles"
  on public.roles for delete
  to authenticated
  using (user_id = auth.uid());
