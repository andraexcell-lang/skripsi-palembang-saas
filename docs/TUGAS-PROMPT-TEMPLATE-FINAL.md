# TUGAS — Susun ULANG prompt generator MMUTP agar mengikuti TEMPLATE FINAL

Fokus tunggal: template final = berkas **TESIS_ANDRE_JULIANSYA_word.docx** (tesis lengkap, 145 hlm; dilampirkan pengguna).
Tujuan: setiap prompt bab/sub-bab pada `backend/src/services/mmutp.service.ts` menghasilkan naskah yang isinya, urutannya, gaya kalimatnya, tabelnya, dan gambarnya SEPERTI template itu — hanya data (judul, variabel, objek, angka, sumber) yang berbeda. Berlaku hanya untuk jenis `tesis_mmutp_pls`. Jangan mengubah jenis lain.

## Cara kerja (urut)
1. Baca `docs/SERAH-TERIMA.md` dan `docs/TEMPLATE-WORD-UNITRI.md` (format Word; sudah di-merge).
2. Ubah template menjadi teks (`pandoc TESIS_ANDRE_JULIANSYA_word.docx -t markdown`) dan buat PETA per sub-bab: urutan paragraf, jumlah paragraf, panjang kira-kira (karakter), jenis kalimat pembuka/penutup, tabel/gambar di dalamnya (judul, kolom, sumber), pola sitasi, dan gaya penomoran.
3. Tulis ulang `PANDUAN_SUB_MMUTP` (per sub), `ATURAN_MMUTP`, `TARGET`, dan `KATA` supaya meniru peta itu. Tiap panduan memuat: urutan wajib, jumlah paragraf/butir, bentuk tabel/gambar, apa yang dilarang. Jangan menyalin kalimat template (isi harus baru dari data proyek); tiru STRUKTUR dan GAYA.
4. Perbarui `pemeriksa.service.ts` agar memeriksa sesuai peta (struktur, tabel wajib, jumlah paragraf, simbol variabel, dsb.).
5. Uji: `cd backend && npx tsc --noEmit && npm test`; tambah tes yang memastikan setiap panduan memuat unsur wajib dari peta.
6. Buka PR ke `main`; jangan merge sendiri. Laporkan peta per sub-bab dan perbedaan sebelum/sesudah.

## Struktur final (sudah ada di kode, jangan diubah)
Bab I: 1.1 Latar Belakang Masalah, 1.2 Identifikasi, 1.3 Pembatasan, 1.4 Perumusan, 1.5 Tujuan, 1.6 Kegunaan.
Bab II: 2.1 Kajian Teoritis (2.1.n tiap variabel; a) Pengertian, Faktor-faktor [variabel terikat], Dimensi dan Indikator), 2.2 Hasil Penelitian yang Relevan (Tabel 2.1, 5 kolom), 2.3 Kerangka Berpikir (Gambar 2.1), 2.4 Hipotesis Penelitian.
Bab III: 3.1 Tempat dan Waktu (Tabel jadwal), 3.2 Populasi dan Sampel (3.2.1, 3.2.2; Slovin), 3.3 Variabel dan Definisi Operasional (kisi-kisi per variabel), 3.4 Instrumen (skala Likert + tabel skor), 3.5 Teknik Analisis Data, 3.6 Pengujian Hipotesis (tabel kriteria uji t).
Bab IV: 4.1 Hasil Analisis (demografi, kategori jawaban, outer loading, AVE, Fornell-Larcker/HTMT, cross loading, reliabilitas, R², f², pengaruh langsung/tidak langsung, Gambar 4.1–4.2), 4.2 Pembahasan Hasil. Bab V: 5.1 Kesimpulan, 5.2 Implikasi Kebijakan, 5.3 Saran. Lampiran: kuesioner, hasil deskriptif, output SmartPLS, tabulasi, Turnitin.

## Aturan pengguna yang HARUS tetap ada (tidak boleh hilang saat menulis ulang)
- Tanpa karangan: sitasi hanya dari daftar jurnal/buku/Sumber wajib pada prompt; angka lapangan hanya dari "Data awal"; kekurangan sumber → `[PERLU SUMBER: …]`; hasil olah data hanya dari data pengguna.
- Latar Belakang: umum → khusus; jumlah paragraf = 5 + 3 × jumlah variabel (4 variabel = 17), tiap paragraf ± 5 baris. Urutan: pembuka MSDM (1), profil objek (1), tiap variabel 3 paragraf (pengertian/teori, hubungan dengan variabel lain, fenomena di objek), research gap 3 paragraf. Kata "dimensi"/"indikator" dilarang di teks; fenomena disusun dari dimensi-indikator. Kutipan: ≥ 8 buku + ≥ 4 jurnal.
- Simbol variabel (Y, Z, X1, X2) dilarang di Bab I dan II (tulis nama variabel), kecuali di Gambar 2.1. Struktur mengikuti jumlah variabel pada judul (berapa pun).
- Alur sumber: jurnal 2022–2026 per hipotesis (≥ 3 jurnal/hipotesis) → kutipan jurnal Bab I dan "Pengertian" Bab II; buku diambil dari buku yang dikutip jurnal itu (sitasi sekunder "dalam" bila perlu); seluruh jurnal → baris Tabel 2.1 dan bahan research gap; faktor yang memengaruhi variabel terikat: 2–3 sumber; dimensi-indikator: 1 sumber per variabel (2–6 dimensi, 2–4 indikator) sebagai acuan tunggal fenomena Bab I, kisi-kisi Bab III, dan kuesioner.
- Bab II Pengertian: 5 jurnal + 5 buku per variabel. Minimum keseluruhan: Daftar Pustaka ≥ 60, buku ≥ 20, penelitian terdahulu (research gap) ≥ 15.
- Hipotesis 3n+1 = rumusan = tujuan; Bab III: bootstrapping 5.000, tanpa uji Sobel, skala Likert dengan "Netral" (=3); Bab V tanpa sitasi; kisi-kisi 4 kolom "No | Dimensi | Indikator | No. Item Pertanyaan".

## Prompt untuk opencode
```
Baca docs/SERAH-TERIMA.md, docs/TEMPLATE-WORD-UNITRI.md, lalu docs/TUGAS-PROMPT-TEMPLATE-FINAL.md di repo andraexcell-lang/skripsi-palembang-saas (branch dari main). Template final = file TESIS_ANDRE_JULIANSYA_word.docx yang saya lampirkan. Ini tugas mandiri: buat peta per sub-bab dari template itu, lalu tulis ulang prompt generator jenis tesis_mmutp_pls (mmutp.service.ts) dan pemeriksa agar naskah yang dihasilkan meniru struktur dan gaya template final, dengan data proyek yang berbeda. Pertahankan semua aturan pengguna pada bagian "Aturan pengguna". Jangan mengubah jenis lain dan jangan mengarang sumber. Jalankan tsc dan npm test, buka PR ke main, jangan merge sendiri, dan laporkan peta serta perubahan.
```
