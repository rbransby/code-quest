-- Optional remote progress for code-quest.
-- Apply in a Supabase project only when keys are ready. No secrets belong in this file.

create table if not exists public.player_progress (
  device_id text primary key,
  unlocked integer not null default 1,
  completed integer[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.player_progress enable row level security;

-- First slice has no child accounts. Device ids are random browser ids.
-- Tighten these policies before any public launch.
create policy "anon can read own-looking progress"
  on public.player_progress
  for select
  to anon
  using (true);

create policy "anon can upsert progress"
  on public.player_progress
  for insert
  to anon
  with check (true);

create policy "anon can update progress"
  on public.player_progress
  for update
  to anon
  using (true)
  with check (true);
