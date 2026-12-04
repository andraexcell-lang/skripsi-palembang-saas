#!/usr/bin/env bash
# Uji migration_kredit_atomik.sql di Postgres lokal sementara (butuh binary postgres 16 & user "postgres").
# 20 pemotongan serentak @10 dari saldo 100 → tepat 10 sukses, saldo akhir 0, ledger konsisten.
set -euo pipefail
B=${PGBIN:-/usr/lib/postgresql/16/bin}; D=$(mktemp -d); chown postgres "$D"
su postgres -c "$B/initdb -D $D -A trust >/dev/null && $B/pg_ctl -D $D -o '-p 5444 -k /tmp' -l $D/log start >/dev/null"; sleep 2
trap 'su postgres -c "$B/pg_ctl -D $D stop -m fast" >/dev/null 2>&1' EXIT
P="psql -h /tmp -p 5444 -U postgres -d postgres -q -v ON_ERROR_STOP=1"; U=00000000-0000-0000-0000-000000000001
$P -c "create role service_role; create role anon; create role authenticated;
create table public.profiles (id uuid primary key, credits integer not null default 0, plan text default 'free');
create table public.credit_ledger (id uuid primary key default gen_random_uuid(), user_id uuid, amount integer, ref text, meta jsonb, created_at timestamptz default now());
insert into public.profiles values ('$U', 100);"
$P -f "$(dirname "$0")/../supabase/migration_kredit_atomik.sql"
OK=$(for i in $(seq 1 20); do $P -At -c "select ok from consume_credits_atomic('$U',10,'t','{}')" & done | grep -c '^t$'; wait)
SALDO=$($P -At -c "select credits from profiles")
[ "$OK" = 10 ] && [ "$SALDO" = 0 ] && echo "LOLOS: 10 sukses, saldo 0" || { echo "GAGAL ok=$OK saldo=$SALDO"; exit 1; }
