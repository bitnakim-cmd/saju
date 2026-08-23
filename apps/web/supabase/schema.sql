-- 사주도감 스키마 (Supabase SQL Editor에서 실행)

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  gender text not null check (gender in ('M', 'F')),
  birth_date date not null,
  birth_time time,
  saju jsonb not null,
  day_gan text not null,
  day_zhi text not null,
  created_at timestamptz not null default now()
);

create table if not exists relations (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references profiles(id) on delete cascade,
  invitee_id uuid not null references profiles(id) on delete cascade,
  compat_type text not null,
  score int not null,
  branch_bonus text,
  created_at timestamptz not null default now(),
  unique (inviter_id, invitee_id)
);

create index if not exists relations_inviter_idx on relations (inviter_id);
create index if not exists relations_invitee_idx on relations (invitee_id);

-- 정책을 만들지 않는다: anon/authenticated 접근 전면 차단.
-- 서버(server action)에서 service role 키로만 접근한다.
alter table profiles enable row level security;
alter table relations enable row level security;
