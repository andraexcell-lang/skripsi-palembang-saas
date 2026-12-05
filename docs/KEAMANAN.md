# Catatan keamanan

## Akses dashboard tanpa login
Token login Supabase disimpan di browser, jadi Next.js tidak bisa memeriksanya di server.
Dulu `/dashboard/*` menampilkan kerangka halaman tanpa login (data tetap ditolak backend 401).
Sekarang `dashboard/layout.tsx` memeriksa sesi dan mengalihkan ke `/login?next=...`.

## Wajib dilakukan pemilik (di luar kode)
1. Jalankan `backend/supabase/migration_keamanan_rls.sql` di Supabase SQL Editor (menutup celah
   pengguna mengubah `credits`/`plan` sendiri lewat REST Supabase).
2. `PROJECT_STATUS.md` menyebut service_role lama bocor di riwayat git → putar (rotate) kunci
   service_role & anon di Supabase, lalu perbarui env Railway/Vercel.
3. Set `FRONTEND_URL` (atau `CORS_ORIGINS`, dipisah koma) di Railway agar CORS terbatas.
4. Pastikan `MIDTRANS_SERVER_KEY` terisi di production dan `BILLING_MOCK` tidak diset.

## Batasan yang diketahui (belum diubah)
- Saldo kredit memakai baca-lalu-tulis (bisa terlewat bila dua permintaan bersamaan); idealnya RPC SQL atomik.
- Pembatas laju di memori per proses (cukup untuk 1 instance).
