# TUGAS OPENCODE 2 — Buku teks otomatis, Daftar Pustaka buku, Bab I ≥ 8 buku + ≥ 4 jurnal

Lanjutan `docs/SERAH-TERIMA.md`. Baca dulu dokumen itu (aturan kerja, arsitektur, jenis MMUTP).
Dasar kode: `main` setelah PR #9 ("MMUTP: sitasi Bab III, DP alfabet, identitas Lampiran 5, pemeriksa per-entri") di-merge. Jika belum, buat branch dari `perbaikan/sumber-bab3-dp-lampiran`. Kerja HANYA di repo `andraexcell-lang/skripsi-palembang-saas`, branch baru, jangan push ke `main` langsung.

## Latar belakang (hasil evaluasi naskah MMUTP "Peran Motivasi Kerja ... Disdik OKI")
- Bab II memuat 0 kutipan buku; 4 variabel hanya berisi `[PERLU SUMBER: 5 definisi buku ...]` karena Sumber wajib kosong.
- Daftar Pustaka hanya berisi jurnal (Crossref + unggahan); buku dari Sumber wajib tidak pernah masuk.
- Bab I hanya memuat jurnal; aturan baru: **≥ 8 buku + ≥ 4 jurnal**, semua bertahun 2022–2026 (teori klasik hanya disebut nama tanpa tahun).
- Populasi/sampel (mis. 285 orang) berasal dari input user pada pilihan populasi sebelum Bab III dibuat — bukan karangan model. Jangan diubah.

## SYARAT MINIMUM (ditegaskan user, sudah ada pemeriksanya)
- Daftar Pustaka ≥ **60** sumber yang benar-benar dikutip; ≥ **20** di antaranya **buku**; analisis research gap ≥ **15** penelitian terdahulu (baris Tabel Hasil Penelitian Relevan).
- Pemeriksa: `periksaProyekMmutp` + `GET /api/projects/:id/periksa-proyek` (kode `dp_kurang`, `buku_kurang`, `research_gap_kurang`). Tugas A harus mampu menghasilkan ≥ 20 buku terverifikasi; tampilkan hasil pemeriksa ini di UI Studio.

## ATURAN KERAS (anti-fabrikasi)
1. DILARANG mengarang buku (penulis, tahun, judul, penerbit, ISBN). Setiap buku harus **terverifikasi** dari sumber nyata (katalog penerbit, Google Books, Perpusnas/ISBN, Scholar, toko buku resmi) lewat pencarian web.
2. Simpan bukti: URL sumber verifikasi per buku. Tidak bisa diverifikasi → jangan dimasukkan; kemungkinan tersisa `[PERLU SUMBER]`.
3. Hanya buku bertahun terbit 2022–2026 (cetakan/edisi baru yang benar-benar ada).
4. Jangan menulis `sb_secret`/kunci apa pun ke file; jangan sentuh repo staging.

## ALUR PROPOSAL YANG DITETAPKAN USER (basis semua tugas; juga ATURAN 16 di `ATURAN_MMUTP`)
1. Cari jurnal 2022–2026 per hipotesis/pengaruh antarvariabel, ≥ 3 jurnal per hipotesis → kutipan jurnal di Latar Belakang dan "Pengertian" tiap variabel Bab II.
2. Buku: baca satu per satu jurnal tersebut, ambil buku yang dikutipnya (daftar rujukan jurnal: Crossref `reference`, OpenAlex `referenced_works`, atau teks sitasi) → dipakai sebagai kutipan buku (sekunder bila perlu). Latar Belakang: 8 buku + 4 jurnal; Bab II Pengertian tiap variabel: 5 jurnal + 5 buku.
3. SELURUH jurnal itu → baris Tabel Penelitian Relevan DAN bahan research gap Latar Belakang.
4. Faktor yang memengaruhi variabel terikat: 2–3 sumber (jurnal/buku) 2022–2026.
5. Dimensi & indikator tiap variabel: 1 sumber (2022–2026) dengan 2–6 dimensi, tiap dimensi 2–4 indikator → acuan fenomena Latar Belakang, kisi-kisi Bab III, dan kuesioner Lampiran.
Implementasi pipeline (belum ada kode): (i) langkah "cari jurnal per hipotesis" (query dari pasangan variabel, ≥3 hasil per jalur, simpan ke content._refs terkelompok per hipotesis); (ii) ekstraktor buku dari rujukan jurnal (filter entri berISBN/volume-title/penerbit, tahun sesuai pilihan user, verifikasi); (iii) "rencana riset" tersimpan per proyek: variabel, hipotesis, jurnal per hipotesis, buku, sumber dimensi/indikator + dimensi/indikator tetap (dibuat sekali, dipakai ulang Bab I, II, III, Lampiran). Prompt bab membaca rencana ini sebagai satu-satunya sumber.

## TUGAS A — "Cari buku teks otomatis" (penuhi 5 buku per variabel Bab II dan 8 buku Bab I)
1. Endpoint baru `POST /api/projects/:id/cari-buku` (auth + cek kepemilikan proyek, rate limit). Input: judul proyek → variabel (X, Z, Y) dari `identitas`/parser variabel yang sudah ada.
2. Untuk tiap variabel cari ≥ 5 kandidat buku (2022–2026) lewat sumber katalog yang bisa diakses backend (mis. Google Books API `volumes?q=intitle:...&orderBy=relevance`, Open Library; Crossref tidak cukup untuk buku). Pilih yang berbahasa/relevan, penerbit jelas.
3. Hasil terstruktur: `{ penulis[], tahun, judul, penerbit, kota?, isbn?, url_verifikasi, variabel }`. Tampilkan di UI sebagai daftar bercentang agar user **menyetujui** sebelum disimpan (tidak otomatis).
4. Simpan yang disetujui ke `custom_sources` (atau kolom baru `buku_teks jsonb` pada proyek — migrasi SQL di `backend/supabase/`, idempoten) dengan struktur di atas, bukan teks bebas.
5. Kuota: batas `custom_sources` MMUTP saat ini 30 — pastikan 4 variabel × 5 + 8 untuk Bab I (≈ 28) muat; naikkan bila perlu.
6. UI: tombol "Cari buku teks" pada halaman buat proyek / "Setelan Naskah" (belum ada; boleh dibuat minimal: edit sumber wajib setelah proyek dibuat).
7. Jika API katalog tidak bisa diakses dari server, kembalikan pesan jelas dan sediakan impor manual (tempel daftar buku → parser).

## TUGAS B — Buku masuk Daftar Pustaka
1. Daftar Pustaka akhir (route generate docx MMUTP, sekitar `H(1, 'DAFTAR PUSTAKA')` di `projects.routes.ts`) harus menggabungkan: jurnal (refs) + **buku terstruktur** (Tugas A).
2. Format buku APA 7: `Penulis, A. B., & Penulis, C. (Tahun). *Judul buku* (edisi). Penerbit.` Jurnal tetap format sekarang. Seragamkan format nama penulis (Nama Belakang, Inisial.) untuk SEMUA entri dan urutkan alfabet (sudah ada pengurutan di PR #9 — perluas agar memakai nama belakang).
3. Hanya masukkan buku yang **benar-benar dikutip** di naskah (cocokkan nama belakang + tahun per entri; pakai logika `cocok()` di `pemeriksa.service.ts`) agar DP tidak berisi buku yang tak dipakai; tampilkan peringatan untuk kutipan tanpa entri DP.
4. Tes baru di `backend/tests/` (daftar pustaka: urut alfabet, buku+jurnal tergabung, buku tak dikutip tidak masuk, format APA).

## TUGAS C — Bab I: wajib ≥ 8 buku + ≥ 4 jurnal
1. Ubah spesifikasi di `backend/src/services/mmutp.service.ts` (panduan `latar_belakang`, `ATURAN_MMUTP`, dan teks "Bab I 6 sub (8 buku+4 jurnal)") menjadi **≥ 8 buku + ≥ 4 jurnal** (jurnal lain dari research gap boleh menambah), sitasi satu per satu, kecuali sub 1.2–1.6 yang tanpa sitasi.
2. Prompt Bab I harus menyertakan daftar buku terstruktur (Tugas A) dan daftar jurnal (refs); model hanya boleh mengutip dari keduanya.
3. `pemeriksa.service.ts`: untuk `bab1` ubah ambang buku ≥ 8 dan jurnal ≥ 4, dan tambah temuan baru `buku_kurang` / `jurnal_kurang` (klasifikasi kutipan berdasarkan apakah entri sah berasal dari buku atau jurnal). Perbarui `docs/JENIS-TESIS-MMUTP-PLS.md`.
4. Bab II tetap 5 jurnal + 5 buku per variabel; pemeriksa menghitung per variabel bila memungkinkan.

## Pengujian & penyerahan
- `cd backend && npx tsc --noEmit && npm test` harus lolos; tambahkan tes baru ke script `test`.
- E2E manual (di PC user): proyek MMUTP judul PALI (Budaya Kerja Digital, Beban Kerja Berlebih → Kinerja ASN via Motivasi Kerja, Setda Kabupaten PALI; Nama MUHAMMAD ARBI SYAPUTRA, NPM 255541040): cari buku → setujui → generate Bab I, II, III, Lampiran → buka panel pemeriksa → unduh .docx. Harapan: Bab I ≥ ≥ 8 buku + ≥ 4 jurnal; Bab II 5+5 per variabel tanpa `[PERLU SUMBER]`; Bab III tanpa sitasi di luar daftar; DP urut alfabet berisi buku + jurnal; Lampiran 5 berisi nama & kampus.
- Buka PR ke `main` dengan ringkasan, daftar file, dan hasil tes. Jangan merge sendiri.
