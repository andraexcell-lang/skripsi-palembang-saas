# SkripsiPlg — Independent Research & Consulting

Layanan SaaS berbahasa Indonesia untuk membantu penyusunan skripsi, tesis, disertasi,
artikel jurnal, hingga tugas tutorial online (Tuton UT & Karil UT) dengan bantuan AI.
Antarmuka memakai identitas visual **Ruang Tulis** (palet Sage, Fraunces + Plus Jakarta
Sans) yang sengaja dibedakan dari mantrariset.com. Dokumen analisis lama tetap tersimpan
di `hasil-analisis-mantrariset/` sebagai arsip.

## Stack

| Lapisan   | Teknologi |
|-----------|-----------|
| Frontend  | Next.js 16 (App Router) + React 19 + Tailwind 4, deploy **Vercel** (`skripsi-palembang-saas.vercel.app`) |
| Backend   | Express + TypeScript, deploy **Railway** (`skripsi-palembang-saas-production.up.railway.app`) |
| Database  | Supabase (Postgres + Auth) |
| AI        | `gemini-2.5-flash` + fallback otomatis ke model cadangan |
| Pembayaran| Midtrans (QRIS/e-wallet/transfer), sandbox |

## Struktur

```
frontend/                 aplikasi Next.js (baca frontend/README.md untuk detail lokal)
backend/                  API Express (port 5000)
hasil-analisis-mantrariset/  dokumen analisis paritas + screenshot referensi
DEPLOY.md                 langkah deploy Vercel + Railway + env
PROJECT_STATUS.md         status tiap fase, keputusan owner, daftar item tertunda
```

## Menjalankan secara lokal

```bash
# Backend (port 5000)
cd backend && npm install && npm run dev

# Frontend (port 3000) — butuh env di frontend/.env.local
cd frontend && npm install && npm run dev
```

Env frontend: `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`),
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
Env backend (rahasia, jangan di-commit): lihat `DEPLOY.md`.

## Uji (Fasa 6 — 7 Okt 2026)

Diverifikasi dengan browser sungguhan (Chromium) + Lighthouse, online (Vercel/Railway)
maupun build lokal:

- **Responsive** — 375px (mobile), 800px (tablet), 1280px (desktop): sidebar jadi
  drawer "Menu" di <1024px, grid billing 1→2→4 kolom, FAB 48×48 tidak menutup konten.
- **Mode gelap/terang** — toggle tema (radiogroup) bekerja dan persist antar halaman;
  varian `dark:` Tailwind dikunci ke class `.dark` (bukan tema OS).
- **Lighthouse** — Accessibility / Best Practices / SEO = **1.0 / 1.0 / 1.0**
  pada landing, login, register, hubungkan, dashboard, billing (kedua mode tema).
- **Performa** — FCP ±148ms (lokal), CLS 0.028 (<0.1).
- **Console** — nol error JavaScript di semua halaman yang diuji.
- **Cross-browser** — **Firefox teruji otomatis (7 Okt): 15/15 PASS** via
  Playwright (`tools/ff-smoke.js`) — nol error console, responsif, tema gelap,
  §3.18 & kartu University lolos. **Safari**: mustahil di Windows, uji manual
  di perangkat Apple (lihat PROJECT_STATUS); output Tailwind → risiko rendah.
- **Mutu hasil generate** — target kedalaman per bab + referensi kaya
  (Crossref + OpenAlex + buku teks kanonik) + `maxOutputTokens` 32rb;
  lolos audit **39/41, 0 gagal** (`node tools/audit-hasil.js <project-id>`).
  Regenerasi bab tanpa browser: `node tools/gen-uji.js <project-id> <bab>`
  (env `UJI_EMAIL`/`UJI_PASS`, backend lokal; `?ulang=1` = 1 kredit).

## Deploy

Lihat [DEPLOY.md](./DEPLOY.md). Status lengkap proyek:
[PROJECT_STATUS.md](./PROJECT_STATUS.md).
