create extension if not exists pgcrypto;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  education text not null default '',
  interests jsonb not null default '[]'::jsonb,
  current_skills jsonb not null default '[]'::jsonb,
  target_career text not null default 'AI/ML Engineer',
  weekly_hours integer not null default 10,
  target_weeks integer not null default 12,
  ai_career_analysis jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  target_career text not null,
  weeks jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  progress_percent integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  target_career text not null,
  questions jsonb not null,
  answers jsonb not null,
  score integer not null,
  skill_updates jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- For a real deployment, configure Row Level Security and user-scoped policies
-- before exposing this database to multiple users.
