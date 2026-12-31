-- The whole database of this app: one row per person, holding only what they have solved (ADR-009).
-- Run it once in the Supabase SQL editor of a new project.

create table if not exists public.progress (
  id uuid primary key references auth.users (id) on delete cascade,
  saved jsonb not null default '{"quiz":{},"exercises":{}}'::jsonb,
  changed timestamptz not null default now()
);

-- Without this every signed-in person could read every row. With it, each reaches only their own.
alter table public.progress enable row level security;

drop policy if exists "read own progress" on public.progress;
create policy "read own progress" on public.progress
  for select using (auth.uid() = id);

drop policy if exists "write own progress" on public.progress;
create policy "write own progress" on public.progress
  for insert with check (auth.uid() = id);

drop policy if exists "change own progress" on public.progress;
create policy "change own progress" on public.progress
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "delete own progress" on public.progress;
create policy "delete own progress" on public.progress
  for delete using (auth.uid() = id);
