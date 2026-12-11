# TUGAS BARU — Alur penyusunan proposal MMUTP (pipeline sumber)

Tugas MANDIRI. Tidak terkait PR #9 maupun `TUGAS-OPENCODE-2.md`; kerjakan di branch sendiri dari `main`.
Baca `docs/SERAH-TERIMA.md` untuk aturan kerja. Aturan keras: jangan mengarang buku/jurnal; semua sumber harus terverifikasi.

## Alur yang ditetapkan user (diterapkan di mesin AI)
1. Cari jurnal 2022–2026 per hipotesis/pengaruh antarvariabel, ≥ 3 jurnal per hipotesis → kutipan jurnal di Latar Belakang dan "Pengertian" tiap variabel Bab II.
2. Buku: baca satu per satu jurnal itu, ambil buku yang dikutipnya → kutipan buku (sitasi sekunder "dalam" bila perlu). Latar Belakang: 8 buku + 4 jurnal. Bab II Pengertian tiap variabel: 5 jurnal + 5 buku.
3. SELURUH jurnal → baris Tabel Penelitian Relevan DAN bahan research gap Latar Belakang.
4. Faktor yang memengaruhi variabel terikat: 2–3 sumber (jurnal/buku) 2022–2026.
5. Dimensi & indikator tiap variabel: 1 sumber (2022–2026) dengan 2–6 dimensi, tiap dimensi 2–4 indikator → acuan fenomena Latar Belakang, kisi-kisi Bab III, dan kuesioner Lampiran.

## Sudah ada
`ATURAN_MMUTP` (butir "ALUR PENYUSUNAN") menyuruh model mengikuti alur ini. Belum ada kode pipeline.

## Yang perlu dibangun
1. **Cari jurnal per hipotesis:** dari variabel judul → daftar jalur hipotesis (3n+1); satu query per jalur (pasangan variabel) ke Crossref/OpenAlex, tahun sesuai `min_year`, ≥ 3 hasil per jalur; simpan terkelompok per hipotesis (mis. `content._refs`).
2. **Ekstraktor buku dari rujukan jurnal:** untuk tiap jurnal ambil daftar rujukan (Crossref `reference`, OpenAlex `referenced_works`), saring entri buku (ISBN/volume-title/penerbit), validasi tahun, hasil terstruktur `{penulis, tahun, judul, penerbit, dikutip_oleh(doi), url}`; user menyetujui sebelum dipakai.
3. **Rencana riset per proyek:** simpan sekali (variabel, hipotesis, jurnal per hipotesis, buku, sumber dimensi/indikator + dimensi/indikator tetap); Bab I, II, III, Lampiran membaca rencana ini sebagai satu-satunya sumber agar konsisten.
4. **Pemeriksa:** tambah temuan bila hipotesis < 3 jurnal, bila ada jurnal yang tidak muncul di Tabel Penelitian Relevan, dan bila dimensi/indikator di kisi-kisi/kuesioner tidak sama dengan rencana.
5. Tes untuk tiap bagian; `cd backend && npx tsc --noEmit && npm test` harus lolos; PR ke `main`, jangan merge sendiri.

## Prompt untuk opencode
```
Baca docs/SERAH-TERIMA.md lalu docs/TUGAS-ALUR-PROPOSAL.md. Ini tugas baru dan mandiri: buat branch dari main, kerjakan bagian "Yang perlu dibangun" butir 1–5 berurutan. Jangan mengarang sumber; verifikasi dan minta persetujuan user sebelum buku dipakai. Jalankan tsc dan npm test, buka PR ke main, jangan merge sendiri, dan laporkan hasilnya.
```
