-- Excellium per-user ownership and RLS hardening.
-- Run in the Supabase SQL editor (or via Supabase CLI).
-- This migration is idempotent and replaces existing permissive policies
-- on the app-owned tables with strict owner-only policies.

-- 1. Ensure ownership columns/indexes exist ---------------------------------

alter table public.strategy_messages
    add column if not exists user_id uuid references auth.users(id) on delete cascade;

alter table public.strategy_messages
    add column if not exists items jsonb;

alter table public.backtest_runs
    add column if not exists report text;

-- Backfill messages with the owning strategy user.
update public.strategy_messages m
set user_id = s.user_id
from public.strategies s
where m.strategy_id = s.id
  and m.user_id is null;

create index if not exists idx_strategy_messages_user_created
    on public.strategy_messages (user_id, created_at desc);

create index if not exists idx_strategy_messages_strategy_created
    on public.strategy_messages (strategy_id, created_at);

create index if not exists idx_strategies_user_updated
    on public.strategies (user_id, updated_at desc);

create index if not exists idx_backtest_runs_user_created
    on public.backtest_runs (user_id, created_at desc);

create index if not exists idx_backtest_runs_strategy_created
    on public.backtest_runs (strategy_id, created_at desc);

-- 2. Replace RLS policies ----------------------------------------------------

do $$
declare
    pol record;
begin
    for pol in
        select policyname, tablename
        from pg_policies
        where schemaname = 'public'
          and tablename in ('strategies', 'strategy_messages', 'backtest_runs', 'profiles')
    loop
        execute format(
            'drop policy if exists %I on public.%I',
            pol.policyname,
            pol.tablename
        );
    end loop;
end $$;

alter table public.strategies enable row level security;
alter table public.strategy_messages enable row level security;
alter table public.backtest_runs enable row level security;
alter table public.profiles enable row level security;

-- Strategies: one owner per row.
create policy "excellium_select_own_strategies"
    on public.strategies for select
    using (auth.uid() = user_id);

create policy "excellium_insert_own_strategies"
    on public.strategies for insert
    with check (auth.uid() = user_id);

create policy "excellium_update_own_strategies"
    on public.strategies for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "excellium_delete_own_strategies"
    on public.strategies for delete
    using (auth.uid() = user_id);

-- Messages: owned directly, with a fallback for legacy rows that predate user_id.
create policy "excellium_select_own_messages"
    on public.strategy_messages for select
    using (
        auth.uid() = user_id
        or exists (
            select 1
            from public.strategies s
            where s.id = strategy_id
              and s.user_id = auth.uid()
        )
    );

create policy "excellium_insert_own_messages"
    on public.strategy_messages for insert
    with check (
        auth.uid() = user_id
        and exists (
            select 1
            from public.strategies s
            where s.id = strategy_id
              and s.user_id = auth.uid()
        )
    );

create policy "excellium_update_own_messages"
    on public.strategy_messages for update
    using (
        auth.uid() = user_id
        or exists (
            select 1
            from public.strategies s
            where s.id = strategy_id
              and s.user_id = auth.uid()
        )
    )
    with check (auth.uid() = user_id);

create policy "excellium_delete_own_messages"
    on public.strategy_messages for delete
    using (
        auth.uid() = user_id
        or exists (
            select 1
            from public.strategies s
            where s.id = strategy_id
              and s.user_id = auth.uid()
        )
    );

-- Backtest runs: owned directly and tied to an owned strategy.
create policy "excellium_select_own_backtests"
    on public.backtest_runs for select
    using (auth.uid() = user_id);

create policy "excellium_insert_own_backtests"
    on public.backtest_runs for insert
    with check (
        auth.uid() = user_id
        and exists (
            select 1
            from public.strategies s
            where s.id = strategy_id
              and s.user_id = auth.uid()
        )
    );

create policy "excellium_delete_own_backtests"
    on public.backtest_runs for delete
    using (auth.uid() = user_id);

-- Profiles: one row per authenticated user.
create policy "excellium_select_own_profile"
    on public.profiles for select
    using (auth.uid() = id);

create policy "excellium_insert_own_profile"
    on public.profiles for insert
    with check (auth.uid() = id);

create policy "excellium_update_own_profile"
    on public.profiles for update
    using (auth.uid() = id)
    with check (auth.uid() = id);

-- 3. updated_at automation ---------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_strategies_set_updated_at on public.strategies;
create trigger trg_strategies_set_updated_at
    before update on public.strategies
    for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_set_updated_at on public.profiles;
create trigger trg_profiles_set_updated_at
    before update on public.profiles
    for each row execute function public.set_updated_at();

-- 4. Server-side profile defaults -------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
    v_name text;
    v_account_type text;
    v_balance numeric(18,2);
begin
    v_name := coalesce(
        nullif(new.raw_user_meta_data ->> 'name', ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Trader'
    );

    v_account_type := case
        when lower(coalesce(new.raw_user_meta_data ->> 'accountType', 'demo')) = 'live'
            then 'live'
        else 'demo'
    end;

    v_balance := case
        when coalesce(new.raw_user_meta_data ->> 'balance', '') ~ '^-?[0-9]+(\.[0-9]+)?$'
            then (new.raw_user_meta_data ->> 'balance')::numeric(18,2)
        when v_account_type = 'live' then 0
        else 10000
    end;

    insert into public.profiles (id, name, account_type, balance)
    values (new.id, v_name, v_account_type, v_balance)
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Backfill profiles for existing users.
insert into public.profiles (id, name, account_type, balance)
select
    u.id,
    coalesce(
        nullif(u.raw_user_meta_data ->> 'name', ''),
        nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
        'Trader'
    ),
    case
        when lower(coalesce(u.raw_user_meta_data ->> 'accountType', 'demo')) = 'live'
            then 'live'
        else 'demo'
    end,
    case
        when coalesce(u.raw_user_meta_data ->> 'balance', '') ~ '^-?[0-9]+(\.[0-9]+)?$'
            then (u.raw_user_meta_data ->> 'balance')::numeric(18,2)
        when lower(coalesce(u.raw_user_meta_data ->> 'accountType', 'demo')) = 'live' then 0
        else 10000
    end
from auth.users u
on conflict (id) do nothing;
