-- Excellium paper trading (simulated money, real market data, 24/7 engine).
-- Run in the Supabase SQL editor. Safe to re-run.
--
-- The AI service writes with the service-role key (bypasses RLS).
-- The browser can only read its own rows.

-- 1. Paper accounts ----------------------------------------------------------

create table if not exists public.paper_accounts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    strategy_id uuid not null references public.strategies(id) on delete cascade,
    symbol text not null,
    timeframe text not null,
    spec jsonb not null default '{}'::jsonb,
    description text,
    status text not null default 'active',
    initial_capital numeric(18,2) not null default 10000,
    balance numeric(18,2) not null default 10000,
    equity numeric(18,2) not null default 10000,
    last_price numeric(20,8),
    last_signal text,
    last_bar_time timestamptz,
    last_entry_bar_ts bigint,
    last_evaluated_at timestamptz,
    last_action_at timestamptz,
    last_note text,
    last_error text,
    last_error_at timestamptz,
    started_at timestamptz not null default now(),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Existing installations may predate some columns.
alter table public.paper_accounts add column if not exists description text;
alter table public.paper_accounts add column if not exists last_price numeric(20,8);
alter table public.paper_accounts add column if not exists last_signal text;
alter table public.paper_accounts add column if not exists last_bar_time timestamptz;
alter table public.paper_accounts add column if not exists last_entry_bar_ts bigint;
alter table public.paper_accounts add column if not exists last_evaluated_at timestamptz;
alter table public.paper_accounts add column if not exists last_action_at timestamptz;
alter table public.paper_accounts add column if not exists last_note text;
alter table public.paper_accounts add column if not exists last_error text;
alter table public.paper_accounts add column if not exists last_error_at timestamptz;

create unique index if not exists idx_paper_accounts_strategy_unique
    on public.paper_accounts (strategy_id);

create index if not exists idx_paper_accounts_user_status
    on public.paper_accounts (user_id, status, updated_at desc);

-- 2. Paper trades ------------------------------------------------------------

create table if not exists public.paper_trades (
    id uuid primary key default gen_random_uuid(),
    account_id uuid not null references public.paper_accounts(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    strategy_id uuid not null references public.strategies(id) on delete cascade,
    symbol text not null,
    timeframe text not null,
    direction text not null,
    status text not null default 'open',
    entry_price numeric(20,8) not null,
    entry_bar_ts bigint not null,
    signal_bar_time timestamptz,
    opened_at timestamptz not null default now(),
    units numeric(20,8) not null default 0,
    risk_amount numeric(18,2) not null default 0,
    stop_distance numeric(20,8),
    stop_price numeric(20,8),
    take_profit numeric(20,8),
    exit_price numeric(20,8),
    exit_bar_ts bigint,
    closed_at timestamptz,
    exit_reason text,
    pnl numeric(18,2),
    pnl_pct numeric(12,4),
    r_multiple numeric(12,4),
    equity_after numeric(18,2),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.paper_trades add column if not exists signal_bar_time timestamptz;
alter table public.paper_trades add column if not exists exit_bar_ts bigint;
alter table public.paper_trades add column if not exists exit_reason text;
alter table public.paper_trades add column if not exists pnl numeric(18,2);
alter table public.paper_trades add column if not exists pnl_pct numeric(12,4);
alter table public.paper_trades add column if not exists r_multiple numeric(12,4);
alter table public.paper_trades add column if not exists equity_after numeric(18,2);

create index if not exists idx_paper_trades_user_opened
    on public.paper_trades (user_id, opened_at desc);

create index if not exists idx_paper_trades_account_opened
    on public.paper_trades (account_id, opened_at desc);

create index if not exists idx_paper_trades_strategy_opened
    on public.paper_trades (strategy_id, opened_at desc);

-- Only one open position per paper account.
create unique index if not exists idx_paper_trades_one_open
    on public.paper_trades (account_id)
    where status = 'open';

-- 3. Ownership security ------------------------------------------------------

alter table public.paper_accounts enable row level security;
alter table public.paper_trades enable row level security;

drop policy if exists "excellium_select_own_paper_accounts" on public.paper_accounts;
create policy "excellium_select_own_paper_accounts"
    on public.paper_accounts for select
    using (auth.uid() = user_id);

drop policy if exists "excellium_select_own_paper_trades" on public.paper_trades;
create policy "excellium_select_own_paper_trades"
    on public.paper_trades for select
    using (auth.uid() = user_id);

-- The app only reads these tables from the browser. Writes go through the
-- AI service with the service-role key.
grant select on public.paper_accounts to authenticated;
grant select on public.paper_trades to authenticated;

-- 4. updated_at automation ---------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_paper_accounts_set_updated_at on public.paper_accounts;
create trigger trg_paper_accounts_set_updated_at
    before update on public.paper_accounts
    for each row execute function public.set_updated_at();

drop trigger if exists trg_paper_trades_set_updated_at on public.paper_trades;
create trigger trg_paper_trades_set_updated_at
    before update on public.paper_trades
    for each row execute function public.set_updated_at();
