# Jenis penelitian baru: Tesis S2 MMUTP (PLS-SEM)

Kode jenis: `tesis_mmutp_pls` (teks bebas di kolom `projects.jenis`, tanpa migrasi DB).

## Isolasi
- Seluruh struktur bab, panduan sub-bab, target kata, dan prompt bab penuh ada di
  `backend/src/services/mmutp.service.ts`.
- `projects.routes.ts` hanya menambah cabang `isMmutp(p)` di: `biayaBab`, `subPanduan`,
  `varianFor`, `babPrompt` (return awal sebelum `map`), `refBlock` (tanpa batasan buku Bab I),
  dan label Kata Pengantar / sampul. Jenis lain tidak berubah (diverifikasi hash prompt
  skripsi/tesis/tesis_tridinanti/disertasi/artikel_scopus x 3 metode x 6 bab identik).
- Frontend: opsi jenis di `proyek/buat`, label di `dashboard`.

## Aturan inti template
- Variabel X, Z (mediasi), Y dibaca dari judul; hipotesis = rumusan = tujuan (3n+1 bila n X + 1 mediasi).
- Sumber hanya dari daftar referensi/sumber wajib; dilarang mengarang; kurang -> `[PERLU SUMBER]`.
- Dimensi & indikator 1 sumber per variabel -> fenomena Bab I, Bab II, kisi-kisi 3.5, kuesioner.
- Tabel Bab I opsional; populasi & sampel tanpa tabel; hanya Gambar 2.1.
- Kisi-kisi 4 kolom (No | Dimensi | Indikator | No. Item Pertanyaan); kuesioner KODE | PERNYATAAN | SS | S | N | TS | STS; Netral = 3.
- Bootstrapping 5.000 subsampel; tanpa uji Sobel; Bab V tanpa kutipan.

## Tes
`cd backend && npm test` (tests/mmutp.test.ts).
