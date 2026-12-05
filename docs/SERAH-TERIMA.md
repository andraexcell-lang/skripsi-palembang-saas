# Serah-terima proyek — instruksi untuk asisten AI (opencode)

> Dokumen ini berisi konteks dan daftar tugas. Bila pengguna berkata "silakan di proses", kerjakan
> bagian **Tugas** secara berurutan, laporkan hasil tiap langkah, dan berhenti untuk bertanya pada langkah
> yang ditandai **[KONFIRMASI]**. Jawab dalam bahasa Indonesia.

## Aturan kerja
- JANGAN menulis, menampilkan, atau meng-commit rahasia (kunci Supabase, `sb_secret_…`, Midtrans, Gemini, isi `.env`).
- JANGAN menjalankan perintah merusak (hapus data, `DROP`, `git push --force`, mematikan RLS) tanpa konfirmasi eksplisit.
- Perubahan kode lewat branch + pull request; jangan push langsung ke `main` kecuali diminta.
- Sebelum mengubah, baca kodenya; setelah mengubah, jalankan typecheck dan tes (lihat bagian Perintah).

## Gambaran proyek
- Repo: `andraexcell-lang/skripsi-palembang-saas`, branch `main`.
- Frontend: Next.js (`frontend/`), di Vercel, domain `skripsiplg.my.id`.
- Backend: Express + TypeScript (`backend/`), **berjalan di PC lokal pemilik** (`api.skripsiplg.my.id`).
- Database/Auth: Supabase project `nkujkrdwpywujcrynuhm`. Tabel utama: `profiles`, `projects`, `credit_ledger`,
  `transactions`, `api_keys`, `documents`, `word_pairings`, `app_settings`, `referral_commissions`.
- AI: Gemini. Referensi: OpenAlex + Crossref. Pembayaran: Midtrans.
- Naskah tersimpan di `projects.content` (jsonb) dengan kunci `bab1…bab5`, `lampiran`.

## Yang sudah selesai (sudah di-merge ke main)
1. **Jenis baru `tesis_mmutp_pls`** (Tesis S2 MMUTP, PLS-SEM) — `backend/src/services/mmutp.service.ts`,
   cabang `isMmutp()` di `backend/src/routes/projects.routes.ts`, opsi di form Buat Proyek. Tes: `backend/tests/mmutp.test.ts`.
2. **Keamanan** — dashboard dialihkan ke `/login` bila tanpa sesi (`frontend/src/app/dashboard/layout.tsx`);
   webhook Midtrans menolak bila server key kosong + cek nominal + klaim atomik; rate limit & CORS & header
   (`backend/src/middleware/security.ts`); migrasi RLS `backend/supabase/migration_keamanan_rls.sql`. Catatan: `docs/KEAMANAN.md`.
3. **Kredit atomik** — `backend/supabase/migration_kredit_atomik.sql`, dipakai `backend/src/services/credits.service.ts`
   (fallback ke jalur lama bila fungsi SQL belum ada). Tes konkurensi: `backend/tests/kredit-atomik.sh`.
4. **Anti-duplikasi bab + pemeriksa naskah** — `backend/src/services/pemeriksa.service.ts`,
   endpoint `GET /api/projects/:id/periksa/:bab`, event SSE `periksa`, komponen `frontend/src/components/PemeriksaNaskah.tsx`.
   Penyebab duplikasi lama: prompt "sambung otomatis" memakai ulang prompt bab penuh.
5. **Kuota Sumber wajib untuk MMUTP** — 30 berkas × 3.000 karakter (jenis lain tetap 10 × 800). Panduan: `docs/PANDUAN-SUMBER-WAJIB-MMUTP.md`.

## Sudah diterapkan langsung di Supabase produksi (`nkujkrdwpywujcrynuhm`)
- RLS: `profiles` hanya SELECT milik sendiri; `api_keys` hanya SELECT/DELETE milik sendiri; hak INSERT/UPDATE/DELETE
  `anon`/`authenticated` dicabut dari tabel kredit, transaksi, komisi, pairing, pengaturan.
- Fungsi `consume_credits_atomic` & `add_credits_atomic` (hanya `service_role`).
- `EXECUTE` pada `handle_new_user` dicabut dari `anon`/`authenticated`.

## Temuan kualitas naskah (konteks)
Proyek `ee9522c6-4cd6-43e5-b624-dc5d781c1b04` (MMUTP, PALI) dibuat dengan backend lama: struktur tidak sesuai
template, Bab I terduplikasi, ada angka yang tampak karangan (capaian 70–78 dari 100, "Kementerian PANRB 2024"),
kutipan sedikit (Bab II 5 kutipan), tabel penelitian relevan kosong. Harus dibuat ulang setelah backend diperbarui.
Daftar buku di sistem hanya buku metodologi; buku teori per variabel harus diisi pengguna lewat **Sumber wajib**.

## Tugas (kerjakan berurutan saat diminta "silakan di proses")
1. **Sinkronkan kode lokal**: `git pull origin main`, `cd backend && npm install`, `cd ../frontend && npm install`.
2. **Verifikasi build**: typecheck backend & frontend dan `npm test` di backend (env uji di bawah). Laporkan hasilnya.
3. **Periksa `backend/.env`** (jangan menampilkan nilainya; cukup laporkan nama variabel yang ada/tidak):
   wajib ada `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_URL`, `GEMINI_API_KEY`;
   untuk pembayaran `MIDTRANS_SERVER_KEY`; `BILLING_MOCK` TIDAK boleh ada; `NODE_ENV=production`.
4. **Restart backend** dan cek `GET /health`. Pastikan log awal tidak berisi peringatan "CORS terbuka".
5. **[KONFIRMASI] Rotasi kunci Supabase** (lakukan bersama pengguna di dashboard): kunci anon + service_role/secret baru →
   perbarui `backend/.env`, Vercel (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), restart, uji login + satu fitur berkredit,
   BARU kemudian nonaktifkan kunci legacy. Aktifkan "Leaked password protection" di Supabase Auth.
6. **Uji MMUTP end-to-end**: buat proyek jenis "Tesis S2 MMUTP" dengan judul 4 variabel (X1, X2, mediasi Z, Y),
   unggah daftar buku per variabel sebagai Sumber wajib, generate Bab I lalu Bab II, baca panel Pemeriksa naskah.
   Kriteria lolos: tidak ada `bagian_ganda`; struktur Bab I 6 sub & Bab II 4 sub sesuai template; Bab II memuat tabel
   "Hasil Penelitian Relevan"; tidak ada `kutipan_tak_dikenal` untuk buku yang diunggah.
7. **Staging** (opsional, tanya dulu): terapkan `migration_keamanan_rls.sql` dan `migration_kredit_atomik.sql` ke
   Supabase `skripsi-palembang-staging` setelah memeriksa skemanya sama.
8. **Backlog**: tambah pemeriksa untuk Bab III–V (kisi-kisi per variabel vs kuesioner, jumlah hipotesis = rumusan = tujuan);
   audit XSS/penyimpanan token di frontend; rate limit berbasis Redis bila backend dipindah ke multi-instance.

## Perintah berguna
```
# tes backend (dari folder backend)
GEMINI_API_KEY=x SUPABASE_URL=http://localhost SUPABASE_ANON_KEY=x npm test
npx tsc --noEmit -p .
# typecheck frontend (dari folder frontend)
npx tsc --noEmit
# jalankan backend
npm run dev
```
(Di Windows PowerShell: set env dulu dengan `$env:GEMINI_API_KEY='x'; $env:SUPABASE_URL='http://localhost'; $env:SUPABASE_ANON_KEY='x'`.)
