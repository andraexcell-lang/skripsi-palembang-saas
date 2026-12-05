/**
 * Pemeriksa naskah otomatis + penjaga duplikasi bab.
 *
 * Dua tugas:
 *  1. Anti-duplikasi: model sering menulis ulang satu bab penuh saat diminta "melanjutkan".
 *     `buangBagianGanda` membuang sub-bab tingkat-2 (N.M) yang judulnya sudah ada;
 *     `gabungSambungan` menempelkan lanjutan tanpa bagian yang sudah ada.
 *  2. `periksaNaskah`: laporan kualitas deterministik (tanpa AI) — bagian ganda, struktur sub-bab,
 *     jumlah kutipan, kutipan yang tidak ada di daftar referensi, tabel wajib, panjang bab,
 *     dan kalimat berangka tanpa sumber. Hasilnya saran untuk penulis, bukan pengganti penilaian.
 */

export type Temuan = {
  kode: string;
  tingkat: 'error' | 'peringatan' | 'info';
  pesan: string;
  contoh?: string[];
};

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const H2 = /^(\d+)\.(\d+)\s+(\S.*)$/;

type Bagian = { judul: string; teks: string };

/** Pecah teks menjadi bagian tingkat-2 (N.M Judul). `awal` = teks sebelum heading pertama. */
function pecahBagian(teks: string): { awal: string; bagian: Bagian[] } {
  const baris = String(teks || '').split('\n');
  let awal = '';
  const bagian: Bagian[] = [];
  let cur: { judul: string; baris: string[] } | null = null;
  for (const b of baris) {
    // toleran terhadap sisa markdown di awal/akhir baris judul ("## 1.1 …", "**1.1 …**")
    const m = b.replace(/^\s*(?:#{1,6}\s*)?(?:\*\*)?/, '').replace(/\*\*\s*$/, '').match(H2);
    if (m) {
      if (cur) bagian.push({ judul: cur.judul, teks: cur.baris.join('\n') });
      cur = { judul: norm(m[3]), baris: [b] };
    } else if (cur) cur.baris.push(b);
    else awal += (awal ? '\n' : '') + b;
  }
  if (cur) bagian.push({ judul: cur.judul, teks: cur.baris.join('\n') });
  return { awal, bagian };
}

/** Pertahankan kemunculan pertama tiap judul tingkat-2; buang salinan berikutnya. */
export function buangBagianGanda(teks: string): { teks: string; dibuang: string[] } {
  const { awal, bagian } = pecahBagian(teks);
  const lihat = new Set<string>();
  const simpan: string[] = [];
  const dibuang: string[] = [];
  for (const b of bagian) {
    if (lihat.has(b.judul)) { dibuang.push(b.judul); continue; }
    lihat.add(b.judul);
    simpan.push(b.teks);
  }
  if (!dibuang.length) return { teks, dibuang };
  return { teks: [awal, ...simpan].filter((x) => x !== '').join('\n'), dibuang };
}

/** Tempel lanjutan ke teks utama tanpa sub-bab tingkat-2 yang sudah ada di teks utama. */
export function gabungSambungan(utama: string, sambung: string): string {
  const ada = new Set(pecahBagian(utama).bagian.map((b) => b.judul));
  const { awal, bagian } = pecahBagian(sambung);
  const baru = bagian.filter((b) => !ada.has(b.judul)).map((b) => b.teks);
  // Tanpa heading sama sekali → lanjutan kalimat biasa, tempel apa adanya.
  if (!bagian.length) return `${utama}\n\n${sambung}`;
  // Bila lanjutan hanya mengulang bagian yang sudah ada, tidak ada yang ditempel.
  const sisa = [awal, ...baru].filter((x) => x.trim() !== '').join('\n');
  return sisa.trim() ? `${utama}\n\n${sisa}` : utama;
}

/** Apakah semua label sub-bab yang diharapkan sudah ada sebagai heading? */
export function strukturLengkap(teks: string, labels: string[]): boolean {
  if (!labels.length) return false;
  const judul = pecahBagian(teks).bagian.map((b) => b.judul);
  return labels.every((l) => { const n = norm(l); return judul.some((j) => j === n || j.startsWith(n) || n.startsWith(j)); });
}

/** Teks berakhir utuh (bukan terpotong di tengah kalimat)? */
export const berakhirUtuh = (teks: string): boolean => /[.!?:;)"”|\]]\s*$/.test(String(teks || '').trim());

/* ===================== Pemeriksa ===================== */

// Target panjang disetel ~70% dari spesifikasi awal agar realistis terhadap output
// model (uji E2E 6 Des: Bab I 13.320 & Bab II 28.659 karakter tanpa spasi) sehingga
// temuan `terlalu_pendek` muncul hanya bila benar-benar jauh di bawah.
const TARGET_PANJANG_MMUTP: Record<string, number> = { bab1: 13000, bab2: 29000, bab3: 18000, bab4: 20000, bab5: 4500, lampiran: 6000 };

export type MasukanPeriksa = {
  bab: string;
  teks: string;
  /** Hanya jenis MMUTP yang diperiksa terhadap spesifikasi ketatnya. */
  mmutp?: boolean;
  /** Label sub-bab yang diharapkan (urut) — dipakai bila mmutp. */
  labelSub?: string[];
  /** Daftar referensi jurnal yang diberikan ke model. */
  refs?: { authors?: string; year?: string; title?: string }[];
  /** Teks bebas berisi sumber yang sah (buku teks, sumber wajib) untuk pencocokan penulis+tahun. */
  sumberTambahan?: string;
  /** Jumlah variabel penelitian (bila diketahui) untuk menghitung paragraf 1.1. */
  jumlahVariabel?: number;
};

const POLA_KUTIP_KURUNG = /\(([A-Z][\p{L}'’.\- ]{1,60}?)(?:,| et al\.?| dan | & )[^()\n]{0,60}?((?:19|20)\d\d)[a-z]?\)/gu;
const POLA_KUTIP_NARATIF = /([A-Z][\p{L}'’\-]+)(?:\s+(?:et al\.?|dkk\.?|dan\s+[A-Z][\p{L}'’\-]+|&\s+[A-Z][\p{L}'’\-]+))?\s+\(((?:19|20)\d\d)[a-z]?\)/gu;
const ADA_KUTIPAN = /\((?:[^()]*?)(?:19|20)\d\d[a-z]?\)/;
const KLAIM_ANGKA = /\d+(?:[.,]\d+)?\s?%|\b\d+\s?[–-]\s?\d+\s+dari\s+\d+|\b(?:rata-rata|mencapai|sebesar|sebanyak|meningkat|menurun|naik|turun)\b[^.]{0,80}\d/i;
const BUKAN_KLAIM = /\b(?:Nomor|No\.|Pasal|Peraturan|Undang-Undang|Keputusan|Surat Edaran|Permen|Perpres|Perda)\b|\[(?:ISI|Diisi|PERLU)/i;
// Kode butir instrumen (mis. KN06, MK01, X1Y…) — bukan klaim angka statistik.
const KODE_ITEM = /\b[A-Z]{2,3}\d{2}\b/;

function kutipan(teks: string): { surname: string; tahun: string; asli: string }[] {
  const hasil: { surname: string; tahun: string; asli: string }[] = [];
  for (const m of teks.matchAll(POLA_KUTIP_KURUNG)) hasil.push({ surname: norm(m[1].split(/[ ,]/)[0]), tahun: m[2], asli: m[0] });
  for (const m of teks.matchAll(POLA_KUTIP_NARATIF)) hasil.push({ surname: norm(m[1]), tahun: m[2], asli: m[0] });
  return hasil;
}

export function periksaNaskah(inp: MasukanPeriksa): Temuan[] {
  const { bab } = inp;
  const teks = String(inp.teks || '');
  const out: Temuan[] = [];
  if (!teks.trim()) return [{ kode: 'kosong', tingkat: 'error', pesan: 'Bab masih kosong.' }];

  // 1) Bagian ganda
  const { dibuang } = buangBagianGanda(teks);
  if (dibuang.length) out.push({ kode: 'bagian_ganda', tingkat: 'error', pesan: `Ada ${dibuang.length} sub-bab yang muncul lebih dari sekali (bab tertulis ulang). Buat ulang bab ini atau hapus salinannya.`, contoh: dibuang.slice(0, 6) });

  // 2) Struktur & Daftar Pustaka di dalam bab (MMUTP)
  const bagian = pecahBagian(teks).bagian;
  if (inp.mmutp && inp.labelSub?.length) {
    const hilang = inp.labelSub.filter((l) => !strukturLengkap(teks, [l]));
    if (hilang.length) out.push({ kode: 'struktur_hilang', tingkat: 'error', pesan: `Sub-bab yang diwajibkan template tidak ditemukan: ${hilang.join('; ')}.`, contoh: hilang });
    const lebih = bagian.filter((b) => !inp.labelSub!.some((l) => { const n = norm(l); return b.judul === n || b.judul.startsWith(n) || n.startsWith(b.judul); }));
    if (lebih.length) out.push({ kode: 'struktur_lebih', tingkat: 'peringatan', pesan: 'Ada sub-bab di luar template.', contoh: lebih.map((b) => b.judul).slice(0, 6) });
  }
  if (inp.mmutp && /^\s*(?:\d+(?:\.\d+)*\s+)?(daftar pustaka|referensi|rujukan|bibliografi)\b/im.test(teks)) {
    out.push({ kode: 'daftar_pustaka_dalam_bab', tingkat: 'peringatan', pesan: 'Bab memuat judul "Daftar Pustaka/Referensi"; template MMUTP menghimpunnya terpusat di akhir.' });
  }

  // 3) Kutipan: jumlah, dan keberadaan di daftar referensi
  const kut = kutipan(teks);
  const unik = new Set(kut.map((k) => `${k.surname}|${k.tahun}`));
  if (inp.mmutp) {
    if (bab === 'bab5') {
      if (kut.length) out.push({ kode: 'kutipan_bab5', tingkat: 'peringatan', pesan: `Bab V seharusnya tanpa kutipan, ditemukan ${unik.size}.` });
    } else if (bab === 'bab1' && unik.size < 8) {
      out.push({ kode: 'kutipan_kurang', tingkat: 'peringatan', pesan: `Latar belakang menargetkan ≥8 kutipan berbeda (buku + jurnal); ditemukan ${unik.size}.` });
    } else if (bab === 'bab2') {
      const nVar = Math.max(bagian.length ? (teks.match(/^\d+(?:\.\d+){2,}\s+Pengertian\b/gim) || []).length : 0, 0) || 4;
      const target = nVar * 5;
      if (unik.size < target) out.push({ kode: 'kutipan_kurang', tingkat: 'peringatan', pesan: `Kajian teoritis menargetkan ≥5 kutipan berbeda per variabel (≈${target} untuk ${nVar} variabel); ditemukan ${unik.size}.` });
    }
  }
  if (inp.refs && bab !== 'bab5') {
    // Entri sah dipisah per karya: nama belakang DAN tahun harus berada pada entri yang SAMA
    // (bukan tersebar di entri berbeda, mis. "Ghozali" milik karya A dan "2023" milik karya B).
    const entriSah = [
      ...inp.refs.map((r) => `${r.authors || ''} ${r.year || ''}`.toLowerCase()),
      ...String(inp.sumberTambahan || '').split(/\n+/).map((x) => x.toLowerCase()).filter(Boolean),
    ];
    const sah = entriSah.join('\n');
    const cocok = (surname: string, tahun: string) => entriSah.some((e) => e.includes(surname) && e.includes(tahun));
    // Sitasi sekunder "(Penulis, tahun dalam Penulis Lain, tahun)": dianggap sah bila
    // penulis LUAR (setelah "dalam") ada di daftar referensi/buku teks.
    const sahSekunder = (asli: string): boolean => {
      const bagian = asli.split(/\bdalam\b/i);
      if (bagian.length < 2) return false;
      const m = bagian.slice(1).join(' ').match(/[A-Z][\p{L}'’\-]+/u);
      return !!m && sah.includes(norm(m[0]));
    };
    const asing = [
      ...new Map(
        kut
          .filter((k) => {
            if (/\bdalam\b/i.test(k.asli) && sahSekunder(k.asli)) return false;
            return !cocok(k.surname, k.tahun);
          })
          .map((k) => [`${k.surname}|${k.tahun}`, k.asli]),
      ).values(),
    ];
    if (asing.length) out.push({ kode: 'kutipan_tak_dikenal', tingkat: 'peringatan', pesan: `${asing.length} kutipan tidak cocok dengan daftar referensi/sumber yang diberikan (kemungkinan karangan model atau rujukan teori klasik) — verifikasi manual.`, contoh: asing.slice(0, 8) });
  }

  // 3b) Aturan penulisan Bab I/II (MMUTP): tanpa simbol variabel; 1.1 tanpa kata dimensi/indikator; jumlah paragraf 5+3n
  if (inp.mmutp && (bab === 'bab1' || bab === 'bab2')) {
    const tanpaGambar = teks.replace(/Gambar\s*2\.1[\s\S]*?(?:\n\s*\n|Sumber:[^\n]*)/i, ' ');
    const sim = [...new Set((tanpaGambar.match(/(?<![\p{L}\p{N}])(?:X[1-9]?|Y|Z)(?![\p{L}\p{N}])/gu) || []))];
    if (sim.length) out.push({ kode: 'simbol_variabel', tingkat: 'peringatan', pesan: `Bab I/II tidak boleh memakai simbol variabel (${sim.join(', ')}); tulis nama variabel sesuai judul.`, contoh: sim });
  }
  if (inp.mmutp && bab === 'bab1') {
    const lb = bagian.find((b) => b.judul.startsWith('latar belakang'));
    if (lb) {
      const kata = (lb.teks.match(/\b(dimensi|indikator)\b/gi) || []).length;
      if (kata) out.push({ kode: 'kata_terlarang_1_1', tingkat: 'peringatan', pesan: `Sub 1.1 memuat kata "dimensi/indikator" ${kata}×; seharusnya tidak ada.` });
      const para = lb.teks.split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x && !/^(?:#{1,6}\s|\*\*|\||Tabel\b|Sumber:|\d+\.\d+\s)/.test(x) && x.length > 150);
      const nVar = inp.jumlahVariabel;
      if (nVar && para.length !== 5 + 3 * nVar) out.push({ kode: 'jumlah_paragraf_1_1', tingkat: 'peringatan', pesan: `Sub 1.1 berisi ${para.length} paragraf; seharusnya ${5 + 3 * nVar} (5 + 3 × ${nVar} variabel).` });
    }
  }

  // 4) Tabel wajib (MMUTP)
  if (inp.mmutp) {
    const tabel = (kata: string[]) => teks.split('\n').some((l) => l.trim().startsWith('|') && kata.every((k) => l.toLowerCase().includes(k)));
    if (bab === 'bab2' && !tabel(['persamaan', 'perbedaan'])) out.push({ kode: 'tabel_hilang', tingkat: 'error', pesan: 'Tabel "Hasil Penelitian Relevan" (No | Peneliti | Persamaan | Perbedaan | Hasil) tidak ditemukan.' });
    if (bab === 'bab3' && !tabel(['dimensi', 'indikator'])) out.push({ kode: 'tabel_hilang', tingkat: 'error', pesan: 'Tabel kisi-kisi instrumen (No | Dimensi | Indikator | No. Item) tidak ditemukan.' });
    if (bab === 'lampiran' && !tabel(['kode', 'pernyataan'])) out.push({ kode: 'tabel_hilang', tingkat: 'error', pesan: 'Tabel kuesioner (KODE | PERNYATAAN | SS | S | N | TS | STS) tidak ditemukan.' });
  }

  // 5) Panjang
  if (inp.mmutp && TARGET_PANJANG_MMUTP[bab]) {
    const n = teks.replace(/\s/g, '').length;
    if (n < TARGET_PANJANG_MMUTP[bab] * 0.7) out.push({ kode: 'terlalu_pendek', tingkat: 'peringatan', pesan: `Panjang ${n.toLocaleString('id-ID')} karakter (tanpa spasi) di bawah 70% target ${TARGET_PANJANG_MMUTP[bab].toLocaleString('id-ID')}.` });
  }

  // 6) Kalimat berangka tanpa sumber (Bab I & II; Bab IV–lampiran memang berisi angka hasil)
  if (bab === 'bab1' || bab === 'bab2') {
    const tanpa: string[] = [];
    for (const par of teks.split('\n')) {
      if (par.trim().startsWith('|') || H2.test(par.trim().replace(/^(?:#{1,6}\s*)?(?:\*\*)?/, ''))) continue;
      for (const k of par.split(/(?<=[.!?])\s+/)) {
        if (KLAIM_ANGKA.test(k) && !ADA_KUTIPAN.test(k) && !BUKAN_KLAIM.test(k) && !KODE_ITEM.test(k)) tanpa.push(k.trim().slice(0, 160));
      }
    }
    if (tanpa.length) out.push({ kode: 'angka_tanpa_sumber', tingkat: 'peringatan', pesan: `${tanpa.length} kalimat memuat klaim angka tanpa kutipan di kalimat yang sama — pastikan ada sumber atau tandai [PERLU SUMBER].`, contoh: tanpa.slice(0, 6) });
  }

  return out;
}

/* ===================== Syarat minimum tingkat PROYEK (MMUTP) ===================== */

export const MINIMAL_MMUTP = { daftarPustaka: 60, buku: 20, researchGap: 15 } as const;

export type RingkasanProyek = {
  dikutip: number; jurnal: number; buku: number; tidakDikenal: number; penelitianTerdahulu: number;
  tersediaRefs: number; tersediaBuku: number;
  temuan: Temuan[];
};

/**
 * Menghitung syarat minimum gabungan seluruh bab: Daftar Pustaka ≥ 60, buku ≥ 20, dan
 * penelitian terdahulu/research gap ≥ 15 (baris Tabel "Hasil Penelitian Relevan").
 * Hanya sitasi yang cocok (penulis+tahun pada SATU entri) dengan jurnal/buku yang diberikan
 * yang dihitung — kutipan karangan model tidak menambah hitungan.
 */
export function periksaProyekMmutp(inp: {
  naskah: Record<string, string>;
  refs: { authors?: string; year?: string }[];
  sumber: string[]; // satu elemen per sumber wajib/buku teks
}): RingkasanProyek {
  const jurnalEntri = inp.refs.map((r) => `${r.authors || ''} ${r.year || ''}`.toLowerCase());
  const bukuEntri = inp.sumber.map((x) => String(x || '').toLowerCase());
  const ada = (daftar: string[], k: { surname: string; tahun: string }) => daftar.some((e) => e.includes(k.surname) && e.includes(k.tahun));
  const unik = new Map<string, 'jurnal' | 'buku' | 'asing'>();
  for (const b of ['bab1', 'bab2', 'bab3', 'bab4']) {
    for (const k of kutipan(String(inp.naskah[b] || ''))) {
      const id = `${k.surname}|${k.tahun}`;
      if (unik.get(id) && unik.get(id) !== 'asing') continue;
      unik.set(id, ada(jurnalEntri, k) ? 'jurnal' : ada(bukuEntri, k) ? 'buku' : 'asing');
    }
  }
  const hitung = (t: string) => [...unik.values()].filter((v) => v === t).length;
  const jurnal = hitung('jurnal'), buku = hitung('buku'), tidakDikenal = hitung('asing');
  const dikutip = jurnal + buku;

  // Penelitian terdahulu = baris bernomor pada bagian "Hasil Penelitian Relevan/Terdahulu" Bab II
  const bag = pecahBagian(String(inp.naskah.bab2 || '')).bagian.find((x) => /penelitian (relevan|terdahulu)/.test(x.judul));
  const penelitianTerdahulu = bag ? (bag.teks.match(/^\s*\|\s*\d+\s*\|/gm) || []).length : 0;

  const M = MINIMAL_MMUTP;
  const temuan: Temuan[] = [];
  if (dikutip < M.daftarPustaka) temuan.push({ kode: 'dp_kurang', tingkat: 'error', pesan: `Daftar Pustaka yang benar-benar dikutip ${dikutip} < minimal ${M.daftarPustaka} (jurnal ${jurnal}, buku ${buku}). Tambah sumber wajib/buku teks lalu buat ulang bab yang kurang kutipan.` });
  if (buku < M.buku) temuan.push({ kode: 'buku_kurang', tingkat: 'error', pesan: `Buku yang dikutip ${buku} < minimal ${M.buku}. Isi Sumber wajib dengan buku teks terverifikasi (pengarang, tahun, judul, penerbit).` });
  if (penelitianTerdahulu < M.researchGap) temuan.push({ kode: 'research_gap_kurang', tingkat: 'error', pesan: `Penelitian terdahulu pada tabel Hasil Penelitian Relevan ${penelitianTerdahulu} < minimal ${M.researchGap} untuk analisis research gap.` });
  if (tidakDikenal) temuan.push({ kode: 'kutipan_tak_dikenal', tingkat: 'peringatan', pesan: `${tidakDikenal} kutipan tidak ada di jurnal/buku yang diberikan; tidak dihitung ke minimal.` });
  return { dikutip, jurnal, buku, tidakDikenal, penelitianTerdahulu, tersediaRefs: inp.refs.length, tersediaBuku: inp.sumber.length, temuan };
}
