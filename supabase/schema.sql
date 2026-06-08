create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  age int not null check (age >= 18 and age <= 100),
  city text not null,
  occupation text not null check (occupation in ('salaried', 'self_employed', 'student', 'other')),
  created_at timestamptz not null default now()
);

create table if not exists public.financial_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  income_range text not null check (income_range in ('under_3L', '3L_7L', '7L_15L', 'above_15L')),
  monthly_surplus int not null check (monthly_surplus >= 0),
  existing_investments text[] not null default array['none']::text[],
  dependents int not null default 0 check (dependents >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.risk_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  responses jsonb not null,
  risk_score int not null check (risk_score >= 1 and risk_score <= 100),
  risk_label text not null check (risk_label in ('conservative', 'moderate', 'aggressive')),
  created_at timestamptz not null default now()
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  allocation jsonb not null,
  suitability_summary text not null,
  risk_flag text,
  raw_prompt text not null,
  raw_response text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.investment_simulations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  monthly_amount int not null check (monthly_amount >= 0),
  horizon_years int not null check (horizon_years > 0),
  projected_corpus numeric not null check (projected_corpus >= 0),
  fund_category text not null,
  status text not null default 'simulated',
  created_at timestamptz not null default now()
);

create index if not exists financial_profiles_user_created_idx on public.financial_profiles(user_id, created_at desc);
create index if not exists risk_profiles_user_created_idx on public.risk_profiles(user_id, created_at desc);
create index if not exists recommendations_user_created_idx on public.recommendations(user_id, created_at desc);
create index if not exists investment_simulations_user_created_idx on public.investment_simulations(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.financial_profiles enable row level security;
alter table public.risk_profiles enable row level security;
alter table public.recommendations enable row level security;
alter table public.investment_simulations enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can read own financial profiles" on public.financial_profiles;
drop policy if exists "Users can insert own financial profiles" on public.financial_profiles;
drop policy if exists "Users can update own financial profiles" on public.financial_profiles;
drop policy if exists "Users can read own risk profiles" on public.risk_profiles;
drop policy if exists "Users can insert own risk profiles" on public.risk_profiles;
drop policy if exists "Users can update own risk profiles" on public.risk_profiles;
drop policy if exists "Users can read own recommendations" on public.recommendations;
drop policy if exists "Users can insert own recommendations" on public.recommendations;
drop policy if exists "Users can update own recommendations" on public.recommendations;
drop policy if exists "Users can read own simulations" on public.investment_simulations;
drop policy if exists "Users can insert own simulations" on public.investment_simulations;
drop policy if exists "Users can update own simulations" on public.investment_simulations;

create policy "Users can read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can read own financial profiles" on public.financial_profiles
  for select using (auth.uid() = user_id);

create policy "Users can insert own financial profiles" on public.financial_profiles
  for insert with check (auth.uid() = user_id);

create policy "Users can update own financial profiles" on public.financial_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can read own risk profiles" on public.risk_profiles
  for select using (auth.uid() = user_id);

create policy "Users can insert own risk profiles" on public.risk_profiles
  for insert with check (auth.uid() = user_id);

create policy "Users can update own risk profiles" on public.risk_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can read own recommendations" on public.recommendations
  for select using (auth.uid() = user_id);

create policy "Users can insert own recommendations" on public.recommendations
  for insert with check (auth.uid() = user_id);

create policy "Users can update own recommendations" on public.recommendations
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can read own simulations" on public.investment_simulations
  for select using (auth.uid() = user_id);

create policy "Users can insert own simulations" on public.investment_simulations
  for insert with check (auth.uid() = user_id);

create policy "Users can update own simulations" on public.investment_simulations
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
