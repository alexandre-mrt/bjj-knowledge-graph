-- Users are managed by Supabase Auth (auth.users)
-- We only create app-specific tables

create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  experience_level text check (experience_level in ('beginner', 'intermediate', 'advanced', 'expert')),
  gi_nogi_preference text check (gi_nogi_preference in ('gi', 'nogi', 'both')) default 'both',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.learned_techniques (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  technique_id text not null,
  confidence_level integer check (confidence_level between 1 and 5) default 1,
  learned_at timestamptz default now(),
  notes text,
  unique(user_id, technique_id)
);

create table public.learning_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  position_id text not null,
  target_date date,
  completed boolean default false,
  created_at timestamptz default now(),
  unique(user_id, position_id)
);

-- RLS policies
alter table public.user_profiles enable row level security;
alter table public.learned_techniques enable row level security;
alter table public.learning_goals enable row level security;

create policy "Users can view own profile" on public.user_profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.user_profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.user_profiles for insert with check (auth.uid() = id);

create policy "Users can view own techniques" on public.learned_techniques for select using (auth.uid() = user_id);
create policy "Users can insert own techniques" on public.learned_techniques for insert with check (auth.uid() = user_id);
create policy "Users can update own techniques" on public.learned_techniques for update using (auth.uid() = user_id);
create policy "Users can delete own techniques" on public.learned_techniques for delete using (auth.uid() = user_id);

create policy "Users can manage own goals" on public.learning_goals for all using (auth.uid() = user_id);
