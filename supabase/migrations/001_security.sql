-- Excellium security: account lockout + audit log
-- Run this in the Supabase SQL editor (or via Supabase CLI migrations).

-- 1. Track failed login attempts for account lockout
create table if not exists public.login_attempts (
    id uuid primary key default gen_random_uuid(),
    email text not null,
    attempted_at timestamptz not null default now(),
    success boolean not null default false,
    ip_address text
);

create index if not exists idx_login_attempts_email_time
    on public.login_attempts (email, attempted_at desc);

alter table public.login_attempts enable row level security;

-- Only service role can read/write (backend/edge function).
create policy "service role only"
    on public.login_attempts
    for all
    using (auth.role() = 'service_role');

-- Helper: is account locked? (5 failures in 15 minutes)
create or replace function public.is_account_locked(p_email text)
returns boolean
language sql
security definer
as $$
    select count(*) >= 5
    from public.login_attempts
    where email = p_email
      and success = false
      and attempted_at > now() - interval '15 minutes';
$$;

-- 2. Audit log for strategy changes
create table if not exists public.audit_log (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete set null,
    action text not null,
    entity text not null,
    entity_id text,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz not null default now()
);

alter table public.audit_log enable row level security;

create policy "users read own audit log"
    on public.audit_log
    for select
    using (auth.uid() = user_id);

create policy "service role writes audit log"
    on public.audit_log
    for insert
    with check (auth.role() = 'service_role');

-- Trigger: audit strategy inserts/updates/deletes
create or replace function public.audit_strategy_change()
returns trigger
language plpgsql
security definer
as $$
begin
    if (tg_op = 'INSERT') then
        insert into public.audit_log (user_id, action, entity, entity_id, metadata)
        values (new.user_id, 'create', 'strategy', new.id, jsonb_build_object('name', new.name));
    elsif (tg_op = 'UPDATE') then
        insert into public.audit_log (user_id, action, entity, entity_id, metadata)
        values (new.user_id, 'update', 'strategy', new.id, jsonb_build_object('stage', new.workflow_stage));
    elsif (tg_op = 'DELETE') then
        insert into public.audit_log (user_id, action, entity, entity_id, metadata)
        values (old.user_id, 'delete', 'strategy', old.id, jsonb_build_object('name', old.name));
    end if;
    return coalesce(new, old);
end;
$$;

drop trigger if exists trg_audit_strategy on public.strategies;
create trigger trg_audit_strategy
    after insert or update or delete on public.strategies
    for each row execute function public.audit_strategy_change();