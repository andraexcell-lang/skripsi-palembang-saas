-- Kredit ATOMIK — jalankan sekali di Supabase SQL Editor.
-- Memperbaiki race condition baca-lalu-tulis: dua permintaan serentak tidak lagi bisa
-- memakai saldo yang sama dua kali (atau menimpa penambahan kredit satu sama lain).
-- Pengurangan & penambahan dilakukan dalam SATU pernyataan UPDATE (terkunci per baris),
-- ledger ditulis pada transaksi yang sama.

create or replace function public.consume_credits_atomic(
  p_user uuid, p_cost integer, p_ref text default '', p_meta jsonb default '{}'::jsonb
) returns table (ok boolean, remaining integer)
language plpgsql security definer set search_path = public as $$
declare v_sisa integer;
begin
  if p_cost is null or p_cost < 0 then raise exception 'cost tidak valid'; end if;
  update public.profiles set credits = credits - p_cost
    where id = p_user and credits >= p_cost
    returning credits into v_sisa;
  if not found then
    select credits into v_sisa from public.profiles where id = p_user;
    if not found then raise exception 'profil tidak ditemukan'; end if;
    return query select false, v_sisa;
    return;
  end if;
  insert into public.credit_ledger (user_id, amount, ref, meta) values (p_user, -p_cost, coalesce(p_ref, ''), coalesce(p_meta, '{}'::jsonb));
  return query select true, v_sisa;
end $$;

create or replace function public.add_credits_atomic(
  p_user uuid, p_amount integer, p_ref text default '', p_meta jsonb default '{}'::jsonb
) returns integer
language plpgsql security definer set search_path = public as $$
declare v_sisa integer;
begin
  update public.profiles set credits = credits + p_amount where id = p_user returning credits into v_sisa;
  if not found then raise exception 'profil tidak ditemukan'; end if;
  insert into public.credit_ledger (user_id, amount, ref, meta) values (p_user, p_amount, coalesce(p_ref, ''), coalesce(p_meta, '{}'::jsonb));
  return v_sisa;
end $$;

-- Hanya backend (service_role) yang boleh memanggil; klien/anon tidak.
revoke all on function public.consume_credits_atomic(uuid, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.add_credits_atomic(uuid, integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.consume_credits_atomic(uuid, integer, text, jsonb) to service_role;
grant execute on function public.add_credits_atomic(uuid, integer, text, jsonb) to service_role;
