/** Uji pemeriksa naskah & anti-duplikasi. Jalankan: npx tsx tests/pemeriksa.test.ts */
import { buangBagianGanda, gabungSambungan, strukturLengkap, berakhirUtuh, periksaNaskah, periksaProyekMmutp } from '../src/services/pemeriksa.service';
let gagal = 0;
const cek = (n: string, ok: boolean, v?: unknown) => { console.log(`${ok ? 'OK  ' : 'GAGAL'} ${n}${v !== undefined ? ' -> ' + JSON.stringify(v) : ''}`); if (!ok) gagal++; };

const subs = ['Latar Belakang', 'Identifikasi Masalah', 'Pembatasan Masalah', 'Perumusan Masalah', 'Tujuan Penelitian', 'Kegunaan Penelitian'];
const salinan = (mulai: number, urut = subs) => urut.map((l, i) => `${1 + (mulai + i) / 100 >= 0 ? '1' : '1'}.${mulai + i} ${l}\n\nIsi ${l} yang cukup panjang. Kinerja pegawai penting (Arsuni, 2022).`).join('\n\n');

// 1) Reproduksi kasus nyata: bab ditulis dua kali (1.1–1.6 lalu 1.7–1.12, judul sama)
const dobel = salinan(1) + '\n\n' + salinan(7);
const r = buangBagianGanda(dobel);
cek('duplikasi: 6 sub ganda terdeteksi', r.dibuang.length === 6, r.dibuang.length);
cek('duplikasi: hanya satu "Latar Belakang" tersisa', (r.teks.match(/Latar Belakang\n/g) || []).length === 1);
cek('duplikasi: bab tanpa duplikat tidak diubah', buangBagianGanda(salinan(1)).teks === salinan(1));
cek('heading ber-markdown tetap dikenali', buangBagianGanda('## 1.1 Latar Belakang\na\n\n**1.2 Latar Belakang**\nb').dibuang.length === 1);

// 2) Sambungan yang menulis ulang bab tidak boleh ditempel
const awal = salinan(1, subs.slice(0, 3));
const sambungUlang = salinan(1, subs); // mengulang 1.1–1.3 lalu menambah 1.4–1.6
const g = gabungSambungan(awal, sambungUlang);
cek('sambung: bagian yang sudah ada tidak diulang', (g.match(/Latar Belakang\n/g) || []).length === 1 && g.includes('Tujuan Penelitian'));
cek('sambung: lanjutan murni mengulang → tidak berubah', gabungSambungan(salinan(1), salinan(1)) === salinan(1));
cek('sambung: lanjutan kalimat tanpa heading ditempel', gabungSambungan('kalimat awal', 'sambungan kalimat').endsWith('sambungan kalimat'));

// 3) Deteksi terpotong vs utuh
cek('struktur lengkap & berakhir utuh → tidak perlu disambung', strukturLengkap(salinan(1), subs) && berakhirUtuh(salinan(1)));
cek('terpotong di tengah kalimat terdeteksi', !berakhirUtuh('Kinerja pegawai di sekretariat daerah dipengaruhi oleh'));
cek('struktur belum lengkap terdeteksi', !strukturLengkap(salinan(1, subs.slice(0, 4)), subs));

// 4) Pemeriksa (MMUTP)
const refs = [{ authors: 'Arsuni, A.', year: '2022' }, { authors: 'Ismail, K., Maryadi, M., & Asri, A.', year: '2022' }];
const bab1 = 'Data survei menunjukkan capaian rata-rata 70–78 dari 100 (Kementerian PANRB, 2024).\n' +
  'Kinerja turun hingga 12% pada tahun lalu.\n' + 'Kinerja penting (Arsuni, 2022). Budaya kerja dibahas Ismail et al. (2022).\n' + dobel;
const t = periksaNaskah({ bab: 'bab1', teks: bab1, mmutp: true, labelSub: subs, refs, sumberTambahan: '' });
const kode = t.map((x) => x.kode);
cek('pemeriksa: bagian ganda dilaporkan', kode.includes('bagian_ganda'));
cek('pemeriksa: kutipan karangan (Kementerian PANRB) dilaporkan', t.find((x) => x.kode === 'kutipan_tak_dikenal')?.contoh?.some((c) => /Kementerian/.test(c)) === true);
cek('pemeriksa: Arsuni & Ismail (ada di daftar) tidak dituduh', !t.find((x) => x.kode === 'kutipan_tak_dikenal')?.contoh?.some((c) => /Arsuni|Ismail/.test(c)));
cek('pemeriksa: angka tanpa sumber dilaporkan', t.find((x) => x.kode === 'angka_tanpa_sumber')?.contoh?.some((c) => /12%/.test(c)) === true);
cek('pemeriksa: kalimat berangka BER-kutipan tidak masuk angka_tanpa_sumber', !t.find((x) => x.kode === 'angka_tanpa_sumber')?.contoh?.some((c) => /70–78/.test(c)));
cek('pemeriksa: kutipan kurang dilaporkan', kode.includes('kutipan_kurang'));
cek('pemeriksa: terlalu pendek dilaporkan', kode.includes('terlalu_pendek'));

const b2 = periksaNaskah({ bab: 'bab2', teks: '2.1 Kajian Teoritis\nisi (Arsuni, 2022).', mmutp: true, labelSub: ['Kajian Teoritis', 'Hasil Penelitian Lain yang Relevan'], refs });
cek('pemeriksa: Bab II tanpa tabel penelitian relevan → error', b2.some((x) => x.kode === 'tabel_hilang'));
cek('pemeriksa: sub-bab template hilang dilaporkan', b2.some((x) => x.kode === 'struktur_hilang'));
const b5 = periksaNaskah({ bab: 'bab5', teks: '5.1 Simpulan\nHasil baik (Arsuni, 2022).', mmutp: true, labelSub: ['Simpulan'], refs });
cek('pemeriksa: Bab V berkutipan → peringatan', b5.some((x) => x.kode === 'kutipan_bab5'));
cek('pemeriksa: Daftar Pustaka dalam bab (MMUTP) dilaporkan', periksaNaskah({ bab: 'bab1', teks: '1.1 Latar Belakang\nx\n\nDaftar Pustaka Bab Ini\nArsuni', mmutp: true, labelSub: ['Latar Belakang'] }).some((x) => x.kode === 'daftar_pustaka_dalam_bab'));
const tSekunder = periksaNaskah({
  bab: 'bab3',
  teks: '3.8 Teknik Analisis Data\nUji mediasi (Kock, 2015 dalam Hair, Black, Babin, & Anderson, 2023).',
  mmutp: true,
  labelSub: ['Teknik Analisis Data'],
  refs,
  sumberTambahan: 'Hair, J. F., Black, W. C., Babin, B. J., & Anderson, R. E. (2023)',
});
cek('pemeriksa: sitasi sekunder "dalam" tidak dituduh karangan', !((tSekunder.find((x) => x.kode === 'kutipan_tak_dikenal')?.contoh || []).some((c) => /Kock/.test(c))));
const tItem = periksaNaskah({ bab: 'bab1', teks: '1.1 Latar Belakang\nMencapai target realisasi program (KN06).', mmutp: true, labelSub: ['Latar Belakang'], refs });
cek('pemeriksa: kode butir (KN06) bukan klaim angka', !((tItem.find((x) => x.kode === 'angka_tanpa_sumber')?.contoh || []).some((c) => /KN06/.test(c))));

// 5) Jenis lain: tidak ada pemeriksaan khusus MMUTP
const lain = periksaNaskah({ bab: 'bab1', teks: salinan(1), mmutp: false, refs });
cek('jenis lain: tanpa temuan khusus MMUTP', !lain.some((x) => ['struktur_hilang', 'terlalu_pendek', 'kutipan_kurang', 'tabel_hilang'].includes(x.kode)));
cek('bab kosong → error', periksaNaskah({ bab: 'bab1', teks: ' ' })[0].kode === 'kosong');

// Kutipan harus cocok dalam SATU entri referensi (regresi: Ghozali 2023 vs karya lain bertahun 2023)
{
  const r = periksaNaskah({ bab: 'bab3', teks: '3.1 Desain\n\nPenelitian ini memakai PLS-SEM (Hair et al., 2023) dan (Ghozali, 2023).', mmutp: true,
    refs: [{ authors: 'Zein Ghozali', year: 2024 }, { authors: 'Pritama, Rezilian', year: 2023 }] } as any);
  const t = r.find((x: any) => x.kode === 'kutipan_tak_dikenal');
  console.log(t && t.contoh.length === 2 ? 'OK silang-entri ditolak' : 'GAGAL silang-entri', t && t.contoh);
  if (!t || t.contoh.length !== 2) gagal++;
}

// Syarat minimum proyek MMUTP (DP ≥ 60, buku ≥ 20, research gap ≥ 15)
{
  const tabel = Array.from({ length: 16 }, (_, i) => `| ${i + 1} | Peneliti | a | b | c |`).join('\n');
  const r = periksaProyekMmutp({
    naskah: { bab1: 'Isi (Rahma, 2023) dan (Fajar, 2024) serta Budi (2022).', bab2: `2.2 Hasil Penelitian Relevan\n${tabel}`, bab3: '', bab4: '' },
    refs: [{ authors: 'Rahma', year: '2023' }, { authors: 'Fajar', year: '2024' }],
    sumber: ['Budi 2022 Manajemen SDM Penerbit X'],
  });
  const ok = r.jurnal === 2 && r.buku === 1 && r.dikutip === 3 && r.penelitianTerdahulu === 16
    && r.temuan.some((t) => t.kode === 'dp_kurang') && r.temuan.some((t) => t.kode === 'buku_kurang')
    && !r.temuan.some((t) => t.kode === 'research_gap_kurang');
  console.log(ok ? 'OK   syarat minimum proyek' : 'GAGAL syarat minimum proyek', JSON.stringify(r));
  if (!ok) gagal++;
}

// Aturan Bab I/II: simbol variabel, kata dimensi/indikator, jumlah paragraf 1.1
{
  const par = (n: number) => Array.from({ length: n }, (_, i) => `Paragraf ${i + 1} ` + 'kata '.repeat(40)).join('\n\n');
  const bagus = periksaNaskah({ bab: 'bab1', teks: `1.1 Latar Belakang\n\n${par(8)}\n\n1.2 Identifikasi Masalah\n\nx`, mmutp: true, jumlahVariabel: 1 } as any);
  const buruk = periksaNaskah({ bab: 'bab1', teks: `1.1 Latar Belakang\n\n${par(3)} Variabel X1 memengaruhi Y melalui Z dengan dimensi dan indikator.\n\n1.2 Identifikasi Masalah\n\nx`, mmutp: true, jumlahVariabel: 4 } as any);
  const kode = (r: any[]) => r.map((x) => x.kode);
  const ok = !kode(bagus).some((k) => ['simbol_variabel', 'kata_terlarang_1_1', 'jumlah_paragraf_1_1'].includes(k))
    && ['simbol_variabel', 'kata_terlarang_1_1', 'jumlah_paragraf_1_1'].every((k) => kode(buruk).includes(k));
  console.log(ok ? 'OK   aturan Bab I (simbol, dimensi/indikator, paragraf)' : 'GAGAL aturan Bab I', kode(bagus), kode(buruk));
  if (!ok) gagal++;
}

console.log(gagal ? `\n${gagal} uji GAGAL` : '\nSemua uji pemeriksa lolos');
process.exit(gagal ? 1 : 0);
