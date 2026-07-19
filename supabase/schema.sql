-- Vistas Study App — Fase 1.5
-- Esquema: users (espejo de auth.users), progress, streak. RLS en todas.

-- ============ USERS ============
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

drop policy if exists "users_select_own" on public.users;
create policy "users_select_own"
  on public.users for select
  using (auth.uid() = id);

-- Alta automática al registrarse en Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ PROGRESS ============
create table if not exists public.progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  unit_id integer not null,
  lesson_id integer not null,
  accuracy numeric,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, unit_id, lesson_id)
);

alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own"
  on public.progress for select
  using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own"
  on public.progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own"
  on public.progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_delete_own"
  on public.progress for delete
  using (auth.uid() = user_id);

-- ============ STREAK ============
create table if not exists public.streak (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current integer not null default 0,
  last_active_date date,
  max_streak integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.streak enable row level security;

drop policy if exists "streak_select_own" on public.streak;
create policy "streak_select_own"
  on public.streak for select
  using (auth.uid() = user_id);

drop policy if exists "streak_insert_own" on public.streak;
create policy "streak_insert_own"
  on public.streak for insert
  with check (auth.uid() = user_id);

drop policy if exists "streak_update_own" on public.streak;
create policy "streak_update_own"
  on public.streak for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
