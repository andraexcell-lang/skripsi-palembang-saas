-- PERBAIKAN KEAMANAN — jalankan sekali di Supabase SQL Editor.
--
-- Masalah: policy lama "for all ... with check (auth.uid() = id)" pada public.profiles
-- membuat pengguna login BISA mengubah barisnya sendiri langsung lewat REST Supabase
-- (kunci anon + token mereka): misalnya credits = 999999 atau plan = 'admin'
-- (backend memercayai profiles.plan untuk hak admin). Semua tulis legit dilakukan
-- backend dengan service_role (melewati RLS), jadi klien cukup boleh MEMBACA baris sendiri.

-- profiles: baca baris sendiri saja
drop policy if exists "own profile" on public.profiles;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);

-- api_keys: hanya lihat/hapus milik sendiri (pembuatan lewat backend)
drop policy if exists "own keys" on public.api_keys;
create policy "own keys read" on public.api_keys for select using (auth.uid() = user_id);
create policy "own keys delete" on public.api_keys for delete using (auth.uid() = user_id);

-- Lapis kedua: cabut hak tulis tabel sensitif dari peran klien.
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update on public.api_keys from anon, authenticated;
revoke insert, update, delete on public.credit_ledger from anon, authenticated;
revoke insert, update, delete on public.transactions from anon, authenticated;
do $$ begin
  if to_regclass('public.referral_commissions') is not null then
    execute 'revoke insert, update, delete on public.referral_commissions from anon, authenticated';
  end if;
end $$;
-- Tabel word_pairings & app_settings: RLS aktif tanpa policy (sudah tertutup untuk klien);
-- cabut juga hak dasarnya.
revoke all on public.word_pairings from anon, authenticated;
do $$ begin
  if to_regclass('public.app_settings') is not null then
    execute 'revoke all on public.app_settings from anon, authenticated';
  end if;
end $$;
