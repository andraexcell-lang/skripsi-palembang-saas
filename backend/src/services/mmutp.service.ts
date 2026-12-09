/**
 * JENIS PENELITIAN BARU — "Tesis S2 MMUTP (PLS-SEM)".
 *
 * Modul ini SENGAJA berdiri sendiri: seluruh struktur bab, panduan sub-bab, target
 * panjang, dan prompt bab penuh khusus jenis ini ada di sini. Jenis lain (skripsi,
 * tesis, tesis_tridinanti, disertasi, artikel) TIDAK memakai berkas ini sehingga
 * perilakunya tidak berubah. projects.routes.ts hanya menambah cabang kecil
 * `if (isMmutp(p))` di titik integrasi (varianFor, subPanduan, babPrompt, label).
 *
 * Aturan inti yang ditanam (hasil rancangan template prompt):
 *  - Variabel (X, Z mediasi, Y) dibaca dari JUDUL; nama konsisten di semua bab.
 *  - Jumlah hipotesis = rumusan masalah = tujuan (rumus: 3n+1 bila n variabel bebas
 *    + 1 mediasi; n bila tanpa mediasi).
 *  - Sumber: hanya dari daftar referensi/buku teks/sumber wajib yang diberikan pada
 *    prompt; dilarang mengarang penulis, tahun, halaman, DOI. Kurang sumber →
 *    tulis [PERLU SUMBER], jangan diisi.
 *  - Dimensi & indikator tiap variabel dari 1 sumber (2022-2026, 2-6 dimensi) menjadi
 *    acuan tunggal untuk fenomena Bab I, Bab II, kisi-kisi Bab III, dan kuesioner.
 *  - Tabel Bab I opsional; populasi & sampel TANPA tabel; hanya Gambar 2.1.
 *  - Kisi-kisi 4 kolom (No | Dimensi | Indikator | No. Item Pertanyaan), kuesioner
 *    berkode (KODE | PERNYATAAN | SS | S | N | TS | STS), skala Netral = 3.
 */

export const JENIS_MMUTP = 'tesis_mmutp_pls';
export const LABEL_MMUTP = 'Tesis S2 MMUTP (PLS-SEM)';

export const isMmutp = (p?: { jenis?: string } | null): boolean => p?.jenis === JENIS_MMUTP;

type SubDef = { key: string; label: string };
type BabDef = { judul: string; subs: SubDef[] };
export type VarianMmutp = Record<string, BabDef>;
const S = (key: string, label: string): SubDef => ({ key, label });

/* Kunci sub-bab yang terikat fitur lain (lampiran, olah data, Bab IV) sengaja memakai
   kunci yang sama dengan varian lama agar fitur tersebut tetap bekerja. */
export const V_TESIS_MMUTP: VarianMmutp = {
  bab1: {
    judul: 'Bab I Pendahuluan',
    subs: [
      S('latar_belakang', 'Latar Belakang'),
      S('identifikasi_masalah', 'Identifikasi Masalah'),
      S('pembatasan_masalah', 'Pembatasan Masalah'),
      S('rumusan_masalah', 'Perumusan Masalah'),
      S('tujuan_penelitian', 'Tujuan Penelitian'),
      S('manfaat_penelitian', 'Kegunaan Penelitian'),
    ],
  },
  bab2: {
    judul: 'Bab II Tinjauan Pustaka',
    subs: [
      S('landasan_teori', 'Kajian Teoritis'),
      S('penelitian_terdahulu_naratif', 'Hasil Penelitian Lain yang Relevan'),
      S('kerangka_berpikir', 'Kerangka Berpikir'),
      S('hipotesis', 'Hipotesis Penelitian'),
    ],
  },
  bab3: {
    judul: 'Bab III Metode Penelitian',
    subs: [
      S('jenis_desain_penelitian', 'Desain Penelitian'),
      S('lokasi_waktu_penelitian', 'Tempat dan Waktu Penelitian'),
      S('populasi_sampel', 'Populasi, Teknik Sampling, dan Sampel'),
      S('rancangan_penelitian', 'Rancangan Penelitian'),
      S('definisi_operasional', 'Definisi Konseptual dan Operasional Variabel'),
      S('skala_pengukuran', 'Skala Pengukuran Data'),
      S('prosedur_pengumpulan', 'Prosedur Pengumpulan Data'),
      S('analisis_smartpls', 'Teknik Analisis Data'),
      S('hipotesis_statistik', 'Hipotesis Statistik'),
    ],
  },
  bab4: {
    judul: 'Bab IV Hasil Analisis dan Pembahasan',
    subs: [
      S('hasil_analisis', 'Hasil Analisis'),
      S('pembahasan_hipotesis', 'Pembahasan Hasil'),
    ],
  },
  bab5: {
    judul: 'Bab V Kesimpulan, Implikasi dan Saran',
    subs: [
      S('simpulan', 'Kesimpulan'),
      S('implikasi_penelitian', 'Implikasi Kebijakan'),
      S('saran', 'Saran'),
    ],
  },
  lampiran: {
    judul: 'Lampiran',
    subs: [
      S('kuisioner', 'Lembar Kuesioner Penelitian'),
      S('hasil_deskriptif', 'Hasil Deskriptif Variabel'),
      S('output_smartpls', 'Output SmartPLS'),
      S('tabulasi_data', 'Tabulasi Data Responden'),
      S('turnitin', 'Laporan Hasil Turnitin'),
    ],
  },
};

/* ===================== ATURAN UMUM (ditempel ke setiap prompt jenis ini) ===================== */

export const ATURAN_MMUTP = `
ATURAN KHUSUS TESIS S2 MMUTP (PLS-SEM) — WAJIB DIPATUHI DI SELURUH BAB:
1. VARIABEL: baca dari JUDUL — X (bebas; bila lebih dari satu: X1, X2, ...), Z (mediasi/intervening, bila ada di judul), Y (terikat). Nama variabel, dimensi, indikator, dan kode butir IDENTIK di Bab I (fenomena), Bab II, kisi-kisi Bab III, dan kuesioner Lampiran.
2. JUMLAH HIPOTESIS: jalur langsung X→Y untuk tiap X; bila ada mediasi tambah X→Z untuk tiap X, satu Z→Y, dan satu jalur tak langsung X→Z→Y untuk tiap X (n variabel bebas + 1 mediasi = 3n+1 hipotesis; contoh 2 variabel bebas = 7: H1 X1→Y, H2 X2→Y, H3 X1→Z, H4 X2→Z, H5 Z→Y, H6 X1→Z→Y, H7 X2→Z→Y). Tanpa mediasi = n hipotesis. Jumlah rumusan masalah = jumlah tujuan = jumlah hipotesis = jumlah butir kesimpulan, selaras satu per satu.
3. SUMBER (ANTI-KARANGAN): sitasi HANYA dari DAFTAR REFERENSI, daftar buku teks, dan SUMBER WAJIB yang diberikan pada prompt ini. DILARANG mengarang nama penulis, tahun, judul, halaman, atau DOI. Fakta angka/lapangan instansi HANYA dari "Data awal penelitian" yang diberikan penulis. BILA pada prompt tidak ada blok "Data awal penelitian", DILARANG menulis angka tentang objek/instansi (jumlah responden, persentase, skor, nilai rata-rata, capaian, tahun statistik) dan DILARANG mengklaim hasil pra-survei/wawancara; tulis fenomena secara naratif tanpa angka atau tandai [PERLU DATA AWAL]. Bila sumber tidak cukup untuk jumlah kutipan yang diminta, tulis kutipan sebanyak sumber yang tersedia lalu tandai kekurangannya dengan [PERLU SUMBER: <keperluan>] — jangan diisi dari ingatan.
4. JURNAL 2022–2026; tiap hipotesis didukung minimal 3 jurnal (relevan dengan jalur tersebut). Buku hanya dikutip bila tercantum pada daftar buku teks/referensi di prompt atau dikutip oleh jurnal pada daftar referensi (kutipan sekunder ditulis jujur sebagai "dalam <penulis jurnal>" bila bukunya tidak ada pada daftar). Penulis teori/buku KLASIK yang tidak ada di daftar (mis. Robbins, Mangkunegara, Hasibuan, Sedarmayanti, Siagian, Cepeda) DILARANG ditulis dengan tahun/tanda kurung sitasi (mis. "Robbins dan Judge (2022)") — sebut namanya TANPA tahun, atau pakai kutipan sekunder melalui jurnal 2022–2026 di daftar. DILARANG pula menulis placeholder seperti "Penulis (Tahun)".
5. DIMENSI & INDIKATOR: tiap variabel memakai 1 sumber (jurnal/buku 2022–2026) yang memiliki 2–6 dimensi; indikator 2–4 per dimensi, kalimat operasional dan terukur. Kode butir: awalan 2 huruf per variabel + nomor urut dua digit (mis. KN01, KN02, ...).
6. FORMAT TABEL: judul DI ATAS ("Tabel N.M" lalu judul Title Case, baris "Judul Tabel: ..." sesuai aturan format), baris "Sumber: ..." DI BAWAH. Kisi-kisi per variabel TEPAT 4 kolom "No | Dimensi | Indikator | No. Item Pertanyaan" (dimensi tebal, indikator bernomor 1., 2., 3. dalam satu sel, kode item satu per baris, TANPA kolom Variabel dan TANPA kolom Sumber; baris "Sumber: Penulis (Tahun)" di bawah tabel).
7. SKALA LIKERT: Sangat Setuju (SS)=5, Setuju (S)=4, Netral (N)=3, Tidak Setuju (TS)=2, Sangat Tidak Setuju (STS)=1. Tabel scoring 2 kolom "Jawaban Responden | Skor".
8. GAMBAR: hanya Gambar 2.1 Kerangka Berpikir (bagan teks). TIDAK ada Gambar 3.1/model struktural di Bab III.
9. TABEL BAB I OPSIONAL: tabel data empiris (Tabel 1.1) dibuat HANYA bila "Data awal penelitian" memuat angka nyata bersumber; bila tidak ada, tulis narasi fenomena TANPA angka, tanpa klaim pra-survei, dan tanpa tabel maupun kalimat rujukan tabel. Dilarang membuat angka.
11. BAB III & SITASI METODOLOGI: kata "bersitasi" pada panduan Bab III HANYA berarti mengutip dari DAFTAR REFERENSI, buku teks, atau SUMBER WAJIB yang tertulis pada prompt. DILARANG menyitasi dari ingatan (mis. Hair et al., Sugiyono, Ghozali, Sekaran, Kock, Shmueli, Nitzl, Hayes) bila karya itu tidak tercantum pada prompt. Bila sumber metodologi tidak tersedia, tulis kaidahnya tanpa sitasi (boleh menyebut nama ahli/nilai ambang tanpa tahun) atau tandai [PERLU SUMBER: ...]. Setiap sitasi di bab mana pun harus punya entri pada Daftar Pustaka.
12. NAMA PENULIS SAMA: bila dua karya berpenulis sama/mirip, tulis nama lengkap atau inisial agar tidak tertukar (mis. "Z. Ghozali (2024)" untuk penelitian instansi, bukan "Ghozali" polos).
13. IDENTITAS LAMPIRAN: pada tabel Laporan Turnitin, Penulis dan Institusi WAJIB diisi dari baris "Identitas" pada prompt (nama mahasiswa, Universitas, Program Studi); DILARANG memakai placeholder "[Nama Mahasiswa]" atau "[Nama Universitas]" bila identitas tersedia.
14. SYARAT MINIMUM KESELURUHAN TESIS (wajib dipenuhi gabungan Bab I–IV): (a) Daftar Pustaka ≥ 60 sumber yang benar-benar dikutip; (b) ≥ 20 di antaranya BUKU; (c) analisis research gap memakai ≥ 15 penelitian terdahulu (Tabel Hasil Penelitian Relevan ≥ 15 baris, tiap baris dari daftar jurnal). Bab I memuat ≥ 8 buku + ≥ 4 jurnal; Bab II ≥ 5 jurnal + ≥ 5 buku per variabel. Gunakan SELURUH jurnal/buku yang tersedia secara merata; bila daftar yang diberikan kurang dari syarat, tulis jujur [PERLU SUMBER: …] — jangan mengarang agar jumlah terpenuhi.
15. TULISAN BAB I & BAB II: JANGAN memakai simbol variabel (Y, Z, X1, X2, dst.) — selalu tulis NAMA variabel sesuai judul (kecuali di Gambar 2.1 Kerangka Berpikir). Di sub 1.1 JANGAN menulis kata "dimensi" maupun "indikator". Struktur mengikuti judul: berapa pun jumlah variabel (satu atau banyak), jumlah paragraf, hipotesis, dan sub variabel menyesuaikan.
16. ALUR PENYUSUNAN (ditetapkan pengguna — SATU basis sumber untuk seluruh bab):
 (a) Basis = JURNAL 2022–2026 yang dicari per hipotesis/pengaruh antarvariabel (≥ 3 jurnal per hipotesis) — daftar referensi pada prompt. Jurnal-jurnal ini dipakai sebagai kutipan jurnal di Latar Belakang dan di "Pengertian" tiap variabel Bab II (kutip dari isi/temuan jurnal tersebut).
 (b) KUTIPAN BUKU diambil dari buku yang DIKUTIP oleh jurnal-jurnal itu (daftar buku/rujukan jurnal dan SUMBER WAJIB pada prompt); tulis sitasi sekunder jujur "Penulis buku (Tahun) dalam Penulis jurnal (Tahun)" bila bukunya tidak ada pada daftar buku teks. DILARANG mengarang buku.
 (c) SELURUH jurnal pada daftar referensi menjadi baris Tabel Hasil Penelitian Relevan (Bab II) DAN bahan research gap di Latar Belakang.
 (d) Faktor-faktor yang memengaruhi variabel terikat: 2–3 sumber (jurnal atau buku) 2022–2026.
 (e) Dimensi & indikator tiap variabel: 1 sumber (jurnal/buku 2022–2026) yang memiliki 2–6 dimensi; tiap dimensi 2–4 indikator. Dimensi & indikator inilah acuan TUNGGAL untuk fenomena di Latar Belakang (tanpa menulis kata dimensi/indikator), kisi-kisi Bab III, dan kuesioner Lampiran.
10. POPULASI & SAMPEL TANPA TABEL: tulis dalam paragraf (populasi total dan rincian per unit kerja, rumus & hitungan sampel, alokasi proporsional per unit dalam kalimat). Tidak ada Tabel sebaran populasi maupun Tabel alokasi sampel.
`;

/* ===================== TARGET KATA PER SUB (generate sub-bab) ===================== */

export const KATA_MMUTP: Record<string, string> = {
  latar_belakang: '1100-1500',
  identifikasi_masalah: '80-150',
  pembatasan_masalah: '80-150',
  rumusan_masalah: '120-260',
  tujuan_penelitian: '120-260',
  manfaat_penelitian: '120-220',
  landasan_teori: '3500-5500',
  penelitian_terdahulu_naratif: '500-1000',
  kerangka_berpikir: '600-1200',
  hipotesis: '500-900',
  jenis_desain_penelitian: '200-400',
  lokasi_waktu_penelitian: '150-300',
  populasi_sampel: '300-600',
  rancangan_penelitian: '150-300',
  definisi_operasional: '1500-2800',
  skala_pengukuran: '200-400',
  prosedur_pengumpulan: '250-450',
  analisis_smartpls: '1200-2200',
  hipotesis_statistik: '300-700',
  hasil_analisis: '1800-2800',
  pembahasan_hipotesis: '2200-3600',
  simpulan: '250-450',
  implikasi_penelitian: '300-600',
  saran: '250-500',
};

/* ===================== PANDUAN ISI PER SUB (generate sub-bab & bab penuh) ===================== */

export const PANDUAN_SUB_MMUTP: Record<string, string> = {
  latar_belakang:
    `Tulis Latar Belakang sesuai JUDUL penelitian, mengalir UMUM → KHUSUS, seluruhnya PARAGRAF NARATIF (bukan daftar/poin). JUMLAH PARAGRAF mengikuti jumlah variabel pada judul: total = 5 + 3 × (jumlah variabel penelitian) paragraf (contoh 4 variabel — satu terikat, satu mediasi, dua bebas — = 17 paragraf). Setiap paragraf kira-kira 5 baris (± 60–80 kata), tanpa sub-judul. Susunan WAJIB berurutan:
(1) 1 paragraf pembuka umum: manajemen sumber daya manusia (MSDM) dan peran strategisnya;
(2) 1 paragraf profil objek penelitian (instansi/organisasi pada judul: peran, tugas pokok, kondisi kepegawaian — hanya fakta dari "Data awal penelitian"/judul, tanpa karangan angka);
(3) 3 paragraf untuk variabel terikat: pengertian dan teori variabel, lalu fenomena di objek penelitian;
(4) 3 paragraf untuk variabel mediasi/intervening (bila ada di judul): pengertian, hubungannya dengan variabel terikat sebagai faktor yang memengaruhinya, lalu fenomena;
(5) 3 paragraf untuk TIAP variabel bebas, berurutan sesuai judul: pengertian, hubungannya dengan variabel lain, lalu fenomena;
(6) 3 paragraf RESEARCH GAP: ketidakkonsistenan hasil penelitian terdahulu, objek/model yang belum diteliti, dan mediasi yang belum diuji — membahas minimal 15 penelitian terdahulu dari daftar referensi (tiap hipotesis minimal 3 jurnal), diakhiri kalimat yang mengarah ke judul penelitian.
Pembahasan fenomena tiap variabel DISUSUN dari dimensi dan indikator variabel itu (1 sumber 2022–2026 yang memiliki 2–6 dimensi), tetapi di teks JANGAN menulis kata "dimensi" atau "indikator" — sebutkan langsung aspeknya dalam kalimat biasa. BILA "Data awal penelitian" disediakan boleh dipakai sebagai temuan pra-survei; bila tidak, tulis fenomena tanpa angka. Tabel 1.1 hanya bila data awal memuat angka bersumber.
KUTIPAN: relevan dan kredibel, rentang tahun sesuai pilihan pengguna (bawaan 2022–2026), pada sub ini WAJIB minimal 8 BUKU + minimal 4 JURNAL berbeda (jurnal lain yang dibahas pada research gap boleh menambah), satu per satu, tidak ditumpuk. Dimensi/indikator yang dirujuk dipakai persis sama di Bab II–III dan kuesioner.`,
  identifikasi_masalah:
    `LANGSUNG 1 kalimat pembuka ("Berdasarkan latar belakang di atas, masalah dalam penelitian ini dapat diidentifikasi sebagai berikut:") lalu 5–7 butir masalah bernomor yang spesifik, berangkat dari fenomena Bab I. DILARANG sitasi.`,
  pembatasan_masalah:
    `Daftar bernomor: (1) ruang lingkup variabel (X, Z, Y sesuai judul); (2) subjek/objek (instansi dan responden); (3) periode/waktu penelitian. DILARANG sitasi.`,
  rumusan_masalah:
    `LANGSUNG 1 kalimat pembuka ("Berdasarkan latar belakang, identifikasi, dan batasan masalah di atas, maka perumusan masalah dalam penelitian ini adalah sebagai berikut:") lalu pertanyaan bernomor untuk SETIAP hipotesis (jalur langsung "Apakah X berpengaruh terhadap Y pada <objek>?", jalur ke mediasi, Z terhadap Y, dan pengaruh tak langsung "melalui Z sebagai variabel mediasi"). Jumlah = jumlah hipotesis (aturan 2). DILARANG sitasi.`,
  tujuan_penelitian:
    `LANGSUNG 1 kalimat pembuka ("Sesuai dengan perumusan masalah di atas, maka tujuan penelitian ini adalah sebagai berikut:") lalu butir bernomor "Untuk mengetahui dan menganalisis pengaruh ..." yang simetris satu per satu dengan rumusan masalah. DILARANG sitasi.`,
  manfaat_penelitian:
    `Dua bagian: "1.6.1 Kegunaan Teoretis" dan "1.6.2 Kegunaan Praktis" (bagi instansi objek, bagi pegawai/karyawan, bagi almamater). DILARANG sitasi.`,
  landasan_teori:
    `2.1 Kajian Teoritis: (1) Landasan Teori Induk (teori utama + asumsi + relevansi pada model); lalu SATU sub-sub untuk tiap variabel dengan urutan Y, Z (bila ada), X1, X2, ... Setiap variabel: a) "Pengertian <variabel>": 1 paragraf pengantar tanpa sitasi, lalu 5 kutipan JURNAL + 5 kutipan BUKU (definisi dari pakar berbeda, kutipan naratif "Nama (Tahun) menjelaskan bahwa ..."), ditutup 1 paragraf sintesis definisi yang dipakai peneliti; b) "Faktor-Faktor yang Mempengaruhi <variabel>" — HANYA untuk variabel Y: dari 2–3 sumber (jurnal/buku 2022–2026), daftar faktor bernomor beserta penjelasan; c) "Dimensi dan Indikator <variabel>" — dari TEPAT 1 sumber (2022–2026) yang memiliki 2–6 dimensi; uraikan tiap dimensi dan 2–4 indikatornya (kalimat operasional). Dilarang mengulang definisi/dimensi yang sama antar variabel. Tabel tidak wajib.`,
  penelitian_terdahulu_naratif:
    `1 paragraf pengantar, lalu TABEL 2.1 "Hasil Penelitian Relevan" TEPAT 5 kolom "No | Peneliti, Tahun, dan Judul | Persamaan | Perbedaan | Hasil", memuat SELURUH jurnal pada daftar referensi (minimal 15 baris penelitian terdahulu dan minimal 3 jurnal untuk tiap hipotesis, 2022–2026). Kolom Persamaan = kesamaan variabel/metode; Perbedaan = perbedaan objek/variabel/metode; Hasil = temuan utama (arah dan signifikansi). Hanya jurnal yang ada pada daftar referensi. Judul tabel di atas, "Sumber:" di bawah. Tutup dengan 1–2 paragraf ringkas yang menegaskan research gap.`,
  kerangka_berpikir:
    `Uraikan tiap jalur hubungan SATU PER SATU bernomor (sebanyak jalur pada aturan 2) dengan argumen teoretis (teori induk) dan dukungan jurnal pada tiap jalur. Akhiri dengan bagan teks terstruktur "Gambar 2.1 Kerangka Berpikir" (baris per kotak, hubungkan dengan →; ISI kotak dengan NAMA variabel sesuai judul — gambar ini satu-satunya tempat yang boleh memakai simbol variabel bila diperlukan) dan "Sumber: Diolah peneliti (Tahun)". Ini satu-satunya gambar pada proposal.`,
  hipotesis:
    `Rumuskan SEMUA hipotesis kerja (H1 s.d. Hn sesuai aturan 2), masing-masing DIDAHULUI 1 paragraf sintesis teoretis dan dukungan 3 jurnal (atau sebanyak yang tersedia pada daftar referensi), lalu rumusan memakai NAMA variabel, mis. "Hn: <Nama Variabel Bebas> berpengaruh positif dan signifikan terhadap <Nama Variabel Terikat>." Hipotesis mediasi: "Hn: <Nama Variabel Bebas> berpengaruh terhadap <Nama Variabel Terikat> melalui <Nama Variabel Mediasi> sebagai variabel mediasi." (tanpa simbol X/Y/Z) Jumlah selaras dengan rumusan masalah dan tujuan.`,
  jenis_desain_penelitian:
    `Pendekatan kuantitatif, jenis dan sifat penelitian (asosiatif/kausal, survei kuesioner), alasan memilih PLS-SEM pada model dengan variabel laten dan mediasi. Boleh bersitasi.`,
  lokasi_waktu_penelitian:
    `Lokasi (objek/instansi pada judul) dan waktu penelitian, lalu TABEL 3.1 "Jadwal Penelitian" bulanan (kolom "No | Kegiatan | Bulan 1 | Bulan 2 | ..." isi "✓" pada bulan pelaksanaan) dengan sumber "Sumber: Peneliti (Tahun)". Tanpa tabel lain.`,
  populasi_sampel:
    `TANPA TABEL — tulis dalam paragraf: (a) populasi: definisi, jumlah total, dan rincian jumlah per unit kerja dalam kalimat (angka dari Data awal; jangan mengarang, bila tidak ada tulis [ISI jumlah populasi]); (b) teknik sampling: bila populasi < 100 gunakan Sampling Jenuh (sensus, tanpa rumus); bila ≥ 100 gunakan rumus Slovin (e = 5%, tampilkan perhitungannya sebagai kalimat/rumus teks biasa tanpa LaTeX) dan alokasi proporsional per unit kerja ditulis dalam kalimat; (c) ukuran sampel akhir. Boleh bersitasi.`,
  rancangan_penelitian:
    `Uraikan rancangan/model penelitian dalam teks (alur variabel X → Z → Y dan jalur hipotesis). TANPA gambar dan tanpa Gambar 3.1; rujuk Gambar 2.1 bila perlu.`,
  definisi_operasional:
    `Untuk SETIAP variabel (Y, Z, X1, X2 sesuai judul): sub-judul "Variabel <nama>", lalu "Definisi Konseptual" (bersumber), "Definisi Operasional" (kalimat operasional pada objek), lalu TABEL KISI-KISI "Kisi-Kisi Instrumen Variabel <nama>" TEPAT 4 kolom "No | Dimensi | Indikator | No. Item Pertanyaan" (dimensi tebal, indikator bernomor dalam satu sel, kode item per baris, kode awalan 2 huruf variabel + nomor dua digit, mis. KN01), "Sumber: Penulis (Tahun)" di bawah tabel. Dimensi/indikator PERSIS sama dengan Bab II; jumlah butir 2–3 per indikator atau sesuai kebutuhan, kode berurutan tanpa lompat.`,
  skala_pengukuran:
    `Skala Likert 5 poin (SS=5, S=4, N=3, TS=2, STS=1) disertai bersitasi; TABEL scoring 2 kolom "Jawaban Responden | Skor" dengan judul di atas dan "Sumber:" di bawah.`,
  prosedur_pengumpulan:
    `Sumber data (primer: kuesioner; sekunder: dokumen instansi), langkah penyebaran dan pengumpulan kuesioner, uji coba/validasi instrumen, penanganan data hilang, dan pengendalian common method bias (prosedural + statistik full collinearity VIF).`,
  analisis_smartpls:
    `PLS-SEM berbantuan SmartPLS 4.0 (alasan memilih, bersitasi). (1) Outer model: Outer Loading ≥ 0,70 (0,60–0,70 dipertahankan bila tidak menurunkan AVE), AVE > 0,50, Fornell-Larcker/HTMT < 0,90, Composite Reliability dan Cronbach's Alpha ≥ 0,70, serta full collinearity VIF untuk common method bias; (2) Inner model: VIF (< 5, ideal < 3), R-Square, F-Square, PLSpredict (Q²predict); (3) uji hipotesis: bootstrapping 5.000 subsampel, uji dua arah, α 5%, interval kepercayaan BCa 95%; (4) pengaruh tak langsung (mediasi) diuji dengan bootstrapping specific indirect effect — TIDAK memakai uji Sobel (alasan bersitasi), klasifikasi mediasi penuh/parsial/tidak ada. Kriteria angka beserta sitasi sumbernya.`,
  hipotesis_statistik:
    `Rumusan H0 dan Ha untuk SETIAP hipotesis (jumlah selaras aturan 2), lalu TABEL aturan pengambilan keputusan (kolom "No | Kriteria | Keputusan": p-value ≤ 0,05 dan t-statistik > 1,96 → H0 ditolak/Ha diterima; selain itu → H0 diterima/Ha ditolak) dengan judul di atas dan "Sumber:" di bawah.`,
  hasil_analisis:
    `Seluruh hasil olah data SmartPLS dengan judul tebal per bagian: karakteristik responden (jenis kelamin, usia, pendidikan, masa kerja), deskriptif variabel (mean, kategori), evaluasi outer model (loading, AVE, reliabilitas, validitas diskriminan, full collinearity VIF), evaluasi inner model (VIF, R², f², PLSpredict), uji hipotesis (path coefficient, t, p, keputusan) termasuk pengaruh tak langsung. Angka WAJIB hanya dari data Bab IV yang diberikan (olah data/tabulasi); dilarang membuat angka. Tiap tabel: judul di atas, "Sumber: Data Primer Diolah (Tahun)" di bawah, diikuti narasi interpretasi.`,
  pembahasan_hipotesis:
    `Bahas SELURUH hipotesis (H1 s.d. Hn) dengan judul tebal per hipotesis; tiap hipotesis memakai 4 pilar: (1) fakta statistik (β, t, p, status diterima/ditolak, arah); (2) besaran pengaruh dan konfirmasi teori induk; (3) komparasi dengan penelitian terdahulu (peneliti dan tahun dari daftar referensi; bila berbeda bahas sebagai research gap); (4) analisis fenomena faktual di instansi objek (dari data awal). Mengacu pada dimensi/indikator yang ditetapkan.`,
  simpulan:
    `LANGSUNG butir kesimpulan bernomor sebanyak hipotesis, menjawab rumusan masalah satu per satu (status hipotesis diterima/ditolak, arah pengaruh, ringkas dan tegas). DILARANG sitasi.`,
  implikasi_penelitian:
    `Implikasi kebijakan bagi manajemen instansi objek: 4 kebijakan bernomor, tiap kebijakan diawali judul tegas lalu 2 butir (a. langkah operasional, b. dampak yang diharapkan), diturunkan dari temuan Bab IV. DILARANG sitasi.`,
  saran:
    `Dua judul tebal: "Saran Praktis" (bagi instansi objek dan bagi pegawai/karyawan) dan "Saran Akademis" (peneliti selanjutnya: variabel/model baru, perluasan objek, pendekatan lain). DILARANG sitasi.`,
  kuisioner:
    `Lembar kuesioner: "Persetujuan Responden", "Identitas Responden", "Petunjuk Pengisian" (keterangan SS/S/N/TS/STS dan skor), lalu satu TABEL per variabel dengan 7 kolom "KODE | PERNYATAAN | SS | S | N | TS | STS" (kolom SS–STS kosong). KODE dan jumlah butir PERSIS sama dengan No. Item Pertanyaan pada kisi-kisi Bab III (tanpa menambah/mengurangi/mengubah kode). Pernyataan = indikator dijadikan kalimat pernyataan sikap pada objek.`,
  hasil_deskriptif:
    `Tabel statistik deskriptif per variabel dan indikator (mean, simpangan baku, min, maks, kategori). Angka bila belum ada data: tulis "[Diisi setelah olah data]" — jangan mengarang.`,
  output_smartpls:
    `Ringkasan output SmartPLS (model, outer loading, CR/AVE, Fornell-Larcker, HTMT, path coefficients, bootstrapping). Bila belum ada data olah: kerangka tabel dengan penanda "[Diisi dari output SmartPLS]" — jangan mengarang angka.`,
  tabulasi_data:
    `Tabulasi jawaban responden per variabel (skala 1–5). Bila belum ada data: kerangka tabel dengan penanda "[Diisi dari data kuesioner]".`,
  turnitin:
    `Laporan Turnitin: tabel Judul Dokumen, Penulis, Institusi, Tanggal Submit, Similarity Index, dengan penanda "[Diisi dari laporan Turnitin]" — jangan mengarang persentase.`,
};

/** Panduan + target kata untuk satu sub (dipakai generate sub-bab). */
export function panduanSubMmutp(key: string): { panduan: string; kata: string; bebasSitasi: boolean } {
  const panduan = PANDUAN_SUB_MMUTP[key] ? `\nPANDUAN ISI (wajib diikuti): ${PANDUAN_SUB_MMUTP[key]}\n${ATURAN_MMUTP}` : `\n${ATURAN_MMUTP}`;
  const bebas = ['identifikasi_masalah', 'pembatasan_masalah', 'rumusan_masalah', 'tujuan_penelitian', 'manfaat_penelitian', 'simpulan', 'implikasi_penelitian', 'saran'].includes(key);
  return { panduan, kata: KATA_MMUTP[key] || '300-600', bebasSitasi: bebas };
}

/* ===================== PROMPT BAB PENUH ===================== */

const NOMOR: Record<string, number> = { bab1: 1, bab2: 2, bab3: 3, bab4: 4, bab5: 5, lampiran: 6 };

export type KonteksMmutp = {
  bab: string;
  /** Blok judul/jenis/metode/bahasa/gaya/data awal. */
  base: string;
  /** Daftar referensi (jurnal + buku teks) hasil refBlock. */
  ref: string;
  /** Sumber wajib dari pembimbing. */
  wajib: string;
  /** Aturan format umum markdown/tabel (konstanta SITASI di route). */
  sitasi: string;
  /** Aturan Bab V tanpa kutipan. */
  sitasiBab5: string;
  scopeNote: string;
  outlineNote: string;
  populasiNote: string;
  desainNote: string;
  softwareNote: string;
  baganNote: string;
  tabulasiNote: string;
  /** Kisi-kisi Bab 3.5 (untuk lampiran). */
  kisiKonteks: string;
  /** Arahan admin (Mesin) sudah digabung oleh pemanggil — tidak ditambahkan di sini. */
};

const SUB_LIST = (bab: string): string =>
  V_TESIS_MMUTP[bab].subs.map((s, i) => `${NOMOR[bab]}.${i + 1} ${s.label}`).join('; ');

function bagianSub(bab: string): string {
  return V_TESIS_MMUTP[bab].subs
    .map((s, i) => `${NOMOR[bab]}.${i + 1} ${s.label}: ${PANDUAN_SUB_MMUTP[s.key] || ''}`)
    .join('\n');
}

/** Pengganti SITASI_KUTIP bawaan (yang membatasi buku ≥2022 dari daftar tetap) agar tidak
 *  bertabrakan dengan aturan sumber jenis ini (buku boleh yang dikutip jurnal referensi). */
const SITASI_KUTIP_MMUTP = `Kutipan: (1) tulis dalam bahasa yang diminta; (2) bodynote sesuai gaya sitasi di setiap sub-bab yang memakai teori/temuan, SATU PER SATU (dilarang menumpuk sitasi ganda dalam satu tanda kurung); jurnal rentang 2022-2026 dari DAFTAR REFERENSI; (3) sub 1.2, 1.3, 1.4, 1.5, dan 1.6 DILARANG memakai sitasi; (4) DILARANG menulis sub-bagian/heading "Daftar Pustaka", "Referensi", "Rujukan", atau "Bibliografi" di dalam bab — seluruh karya yang disitasi dihimpun TERPUSAT pada Daftar Pustaka akhir oleh sistem; (5) jangan mengarang DOI/judul di luar daftar referensi.`;

const TARGET: Record<string, string> = {
  bab1: 'TARGET KEDALAMAN: total BAB I minimal 13.000 karakter; sub 1.1 terdiri dari 5 + 3×(jumlah variabel) paragraf (± 5 baris per paragraf) minimal 7.500 karakter dengan minimal 8 kutipan buku dan 4 kutipan jurnal.\n',
  bab2: 'TARGET KEDALAMAN: total BAB II minimal 29.000 karakter; sub 2.1 minimal 19.000 karakter — tiap variabel mendapat pengertian (5 jurnal + 5 buku), dimensi dan indikator; variabel Y juga faktor yang memengaruhi.\n',
  bab3: 'TARGET KEDALAMAN: total BAB III minimal 18.000 karakter; sub 3.5 (definisi operasional + kisi-kisi per variabel) dan 3.8 (teknik analisis) paling rinci.\n',
  bab4: 'TARGET KEDALAMAN: total BAB IV minimal 20.000 karakter; 4.1 minimal 10.500 karakter, 4.2 minimal 8.500 karakter (tiap hipotesis minimal 4 paragraf).\n',
  bab5: 'TARGET KEDALAMAN: minimal 4.500 karakter; kesimpulan sebanyak hipotesis, implikasi 4 kebijakan, saran praktis dan akademis.\n',
  lampiran: 'TARGET KEDALAMAN: minimal 6.000 karakter — 6.1 kuesioner LENGKAP seluruh butir kisi-kisi; 6.2–6.5 kerangka tabel jujur dengan penanda [Diisi ...], tanpa angka karangan.\n',
};

export function buatPromptBabMmutp(k: KonteksMmutp): string {
  const { bab } = k;
  const judulBab = V_TESIS_MMUTP[bab]?.judul.toUpperCase() || 'BAB';
  const jumlahSub = V_TESIS_MMUTP[bab]?.subs.length || 0;
  const struktur =
    `Susun ${judulBab} untuk TESIS S2 MAGISTER MANAJEMEN (PLS-SEM) dengan TEPAT ${jumlahSub} sub-bagian berurutan: ${SUB_LIST(bab)}.\n` +
    `PANDUAN TIAP SUB-BAGIAN (wajib diikuti):\n${bagianSub(bab)}\n`;

  let khusus = '';
  if (bab === 'bab2') khusus = `${k.baganNote}`;
  if (bab === 'bab3') khusus = `${k.populasiNote}${k.desainNote}${k.softwareNote}`;
  if (bab === 'bab4') khusus = `${k.tabulasiNote}`;
  if (bab === 'lampiran' && k.kisiKonteks) {
    khusus = `KONTEKS WAJIB — KISI-KISI DARI BAB 3.5 (jumlah butir & kode item di Lampiran 6.1 WAJIB persis mengikuti indikator di sini):\n${k.kisiKonteks}\n`;
  }

  const penutup = bab === 'bab5' ? k.sitasiBab5 : `${k.sitasi}${SITASI_KUTIP_MMUTP}`;
  const awalan = bab === 'bab4' || bab === 'bab5' ? '' : 'Judul: karya berikut.\n';

  return (
    `${struktur}${TARGET[bab] || ''}${khusus}${ATURAN_MMUTP}${awalan}${k.base}${k.ref}\n${k.wajib}` +
    `Tulis akademik formal Indonesia, siap tempel ke Word.\n${k.scopeNote}${k.outlineNote}${penutup}`
  );
}
