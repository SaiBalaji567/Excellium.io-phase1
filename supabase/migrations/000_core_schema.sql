-- Excellium core tables.
-- Safe to run on an existing database: only creates tables/indexes that are missing.
-- Run this before 001_security.sql on a fresh Supabase project.

create table if not exists public.strategies (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    name text not null default 'Untitled Strategy',
    workflow_stage text not null default 'draft',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.strategy_messages (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade,
    strategy_id uuid not null references public.strategies(id) on delete cascade,
    role text not null,
    type text,
    text text,
    items jsonb,
    created_at timestamptz not null default now()
);

-- Existing installations may predate these columns.
alter table public.strategies
    add column if not exists user_id uuid references auth.users(id) on delete cascade;

alter table public.strategy_messages
    add column if not exists user_id uuid references auth.users(id) on delete cascade;

alter table public.strategy_messages
    add column if not exists items jsonb;

create index if not exists idx_strategies_user_updated
    on public.strategies (user_id, updated_at desc);

create index if not exists idx_strategy_messages_strategy_created
    on public.strategy_messages (strategy_id, created_at);

create index if not exists idx_strategy_messages_user_created
    on public.strategy_messages (user_id, created_at desc);

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    name text,
    account_type text not null default 'demo',
    balance numeric(18,2) not null default 10000,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
