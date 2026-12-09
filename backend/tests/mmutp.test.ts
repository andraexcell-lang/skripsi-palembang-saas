/**
 * Uji unit jenis baru "Tesis S2 MMUTP (PLS-SEM)" (tesis_mmutp_pls).
 * Memastikan: struktur bab, isi prompt bab penuh & sub-bab sesuai template, dan
 * jenis lama TIDAK terpengaruh. Jalankan: `npm test` di folder backend.
 */
let gagal = 0;
const cek = (nama: string, syarat: boolean, nilai?: unknown) => {
  console.log(`${syarat ? 'OK  ' : 'GAGAL'} ${nama}${nilai !== undefined ? ' -> ' + JSON.stringify(nilai) : ''}`);
  if (!syarat) gagal++;
};

(async () => {
  // Modul rute memuat konfigurasi layanan; nilai uji cukup agar tidak melempar saat impor.
  process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'uji';
  process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'http://localhost:1';
  process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'uji';

  const rute: any = await import('../src/routes/projects.routes');
  const mm: any = await import('../src/services/mmutp.service');
  const { varianFor, babPrompt, outlineFor, biayaBab } = rute;
  const { JENIS_MMUTP, V_TESIS_MMUTP, PANDUAN_SUB_MMUTP, KATA_MMUTP, ATURAN_MMUTP } = mm;

  const refs = [{ doi: '10.1/x', title: 'Judul Artikel', authors: 'Penulis', year: '2024', url: 'u' }];
  const dasar = { judul: 'Pengaruh Kompensasi Non Finansial dan POS terhadap Turnover Intention melalui Employee Engagement di PT Contoh', metode: 'Kuantitatif', citation_style: 'APA 7th', language: 'Indonesia', fetch_fenomena: true, identitas: {}, custom_sources: [] };
  const pm = { ...dasar, jenis: JENIS_MMUTP, content: {} };

  // 1) Struktur varian
  const v = varianFor(pm);
  cek('jenis = tesis_mmutp_pls', JENIS_MMUTP === 'tesis_mmutp_pls');
  cek('Bab I 6 sub', v.bab1.subs.length === 6);
  cek('Bab II 4 sub', v.bab2.subs.length === 4);
  cek('Bab III 9 sub (3.1 Desain … 3.9 Hipotesis Statistik)', v.bab3.subs.length === 9 && v.bab3.subs[8].key === 'hipotesis_statistik');
  cek('Bab IV 2 sub, Bab V 3 sub', v.bab4.subs.length === 2 && v.bab5.subs.length === 3);
  cek('Lampiran 5 sub (kuesioner dulu)', v.lampiran.subs.length === 5 && v.lampiran.subs[0].key === 'kuisioner');
  cek('outlineFor memakai varian baru', outlineFor(pm).bab3.subs[2] === '3.3 Populasi, Teknik Sampling, dan Sampel');

  // 2) Setiap sub punya panduan dan target kata
  const semuaSub = Object.values(V_TESIS_MMUTP).flatMap((b: any) => b.subs.map((s: any) => s.key));
  cek('semua sub punya PANDUAN', semuaSub.every((k: string) => !!PANDUAN_SUB_MMUTP[k]), semuaSub.filter((k: string) => !PANDUAN_SUB_MMUTP[k]));
  const subTanpaKata = semuaSub.filter((k: string) => !KATA_MMUTP[k] && !['kuisioner', 'hasil_deskriptif', 'output_smartpls', 'tabulasi_data', 'turnitin'].includes(k));
  cek('semua sub naskah punya target kata', subTanpaKata.length === 0, subTanpaKata);

  // 3) Prompt bab penuh memuat aturan template
  const babs = ['bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'lampiran'];
  const pr: Record<string, string> = {};
  for (const b of babs) pr[b] = babPrompt(b, { ...pm, content: b === 'lampiran' ? { bab3: '3.4 Rancangan\nx\n3.5 Definisi Konseptual dan Operasional Variabel\nKISI-KISI-UJI KN01\n3.6 Skala\ny' } : {} }, refs, {});
  cek('semua bab memuat ATURAN MMUTP', babs.every((b) => pr[b].includes('ATURAN KHUSUS TESIS S2 MMUTP')));
  cek('Bab I: 8 buku + 4 jurnal, 5+3n paragraf, tanpa simbol/dimensi', pr.bab1.includes('8 BUKU + minimal 4 JURNAL') && pr.bab1.includes('16. ALUR PENYUSUNAN') && pr.bab1.includes('5 + 3 × (jumlah variabel penelitian)') && pr.bab1.includes('JANGAN menulis kata "dimensi" maupun "indikator"') && pr.bab1.includes('Tabel 1.1 hanya bila'));
  cek('Bab I: tanpa paksaan tabel fenomena bawaan', !pr.bab1.includes('Sertakan tabel fenomena di latar belakang'));
  cek('Bab II: pengertian 5 jurnal + 5 buku, faktor khusus Y', pr.bab2.includes('5 kutipan JURNAL + 5 kutipan BUKU') && pr.bab2.includes('HANYA untuk variabel Y'));
  cek('Bab III: populasi/sampel TANPA TABEL', pr.bab3.includes('TANPA TABEL — tulis dalam paragraf'));
  cek('Bab III: tanpa Gambar 3.1', pr.bab3.includes('TANPA gambar dan tanpa Gambar 3.1'));
  cek('Bab III: kisi-kisi 4 kolom format asli', pr.bab3.includes('"No | Dimensi | Indikator | No. Item Pertanyaan"') && !pr.bab3.includes('No. Butir Pernyataan'));
  cek('Bab III: bootstrapping 5.000 & tanpa Sobel', pr.bab3.includes('5.000 subsampel') && pr.bab3.includes('TIDAK memakai uji Sobel'));
  cek('Bab V: tanpa kutipan', pr.bab5.includes('BAB V TANPA KUTIPAN'));
  cek('Lampiran: kuesioner KODE | PERNYATAAN | SS | S | N | TS | STS', pr.lampiran.includes('KODE | PERNYATAAN | SS | S | N | TS | STS'));
  cek('Lampiran: tanpa kolom KS lama', !pr.lampiran.includes('NO | PERNYATAAN | SS | S | KS'));
  cek('Lampiran: kisi-kisi 3.5 terbawa sebagai konteks', pr.lampiran.includes('KISI-KISI-UJI KN01') && !pr.lampiran.includes('3.6 Skala'));
  cek('ATURAN: rumus hipotesis 3n+1 & anti-karangan', ATURAN_MMUTP.includes('3n+1') && ATURAN_MMUTP.includes('DILARANG mengarang'));
  cek('Skala Netral=3 (bukan Kurang Setuju)', ATURAN_MMUTP.includes('Netral (N)=3') && !ATURAN_MMUTP.includes('Kurang Setuju'));

  // 4) Jenis lama TIDAK terpengaruh
  for (const jenis of ['skripsi', 'tesis', 'tesis_tridinanti', 'disertasi']) {
    const p = { ...dasar, jenis, content: {} };
    const semua = babs.map((b) => babPrompt(b, p, refs, {})).join('\n');
    cek(`${jenis}: tidak memuat aturan MMUTP`, !semua.includes('ATURAN KHUSUS TESIS S2 MMUTP'));
  }
  cek('tridinanti: Bab III tetap 6 sub', varianFor({ jenis: 'tesis_tridinanti' }).bab3.subs.length === 6);
  cek('biaya bab: MMUTP = tesis (8), skripsi tetap bawaan', biayaBab({ jenis: JENIS_MMUTP }, 'bab1') === 8 && biayaBab({ jenis: 'skripsi' }, 'bab1') !== 8);

  console.log(gagal ? `\n${gagal} uji GAGAL` : '\nSemua uji MMUTP lolos');
  process.exit(gagal ? 1 : 0);
})();
