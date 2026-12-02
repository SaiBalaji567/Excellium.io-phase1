-- Backtest runs: persist real backtest results per strategy/user
-- Run in Supabase SQL editor or via Supabase CLI migrations.

create table if not exists public.backtest_runs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    strategy_id uuid not null references public.strategies(id) on delete cascade,
    symbol text not null,
    timeframe text not null,
    data_source text,
    spec jsonb not null default '{}'::jsonb,
    metrics jsonb not null default '{}'::jsonb,
    equity_curve jsonb not null default '[]'::jsonb,
    drawdown_curve jsonb not null default '[]'::jsonb,
    monthly_returns jsonb not null default '[]'::jsonb,
    trades jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_backtest_runs_user_created
    on public.backtest_runs (user_id, created_at desc);

create index if not exists idx_backtest_runs_strategy_created
    on public.backtest_runs (strategy_id, created_at desc);

alter table public.backtest_runs enable row level security;

create policy "users read own backtest runs"
    on public.backtest_runs
    for select
    using (auth.uid() = user_id);

create policy "users insert own backtest runs"
    on public.backtest_runs
    for insert
    with check (auth.uid() = user_id);

create policy "users delete own backtest runs"
    on public.backtest_runs
    for delete
    using (auth.uid() = user_id);
