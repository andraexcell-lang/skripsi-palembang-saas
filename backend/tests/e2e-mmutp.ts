/**
 * Tugas 6 — Uji MMUTP end-to-end.
 *
 * Alur: login Supabase (TEST_EMAIL/TEST_PASSWORD) -> POST /api/projects -> generate
 * Bab I & II via SSE (/generate-bab-stream) -> GET /periksa/:bab -> cetak laporan.
 *
 * KREDENSIAL: dibaca HANYA dari env TEST_EMAIL & TEST_PASSWORD. Tidak pernah
 * ditulis ke berkas maupun dicetak. SUPABASE_URL/ANON dibaca dari backend/.env.
 *
 * Jalankan (dari folder backend):
 *   npx tsx tests/e2e-mmutp.ts
 *
 * Env opsional:
 *   API_BASE        (default http://localhost:5056)
 *   SUMBER_UJI_DIR  (default <repo>/sumber-uji) — semua *.txt = satu buku per baris
 *   E2E_OUT_DIR     (default <backend>/e2e-out)
 *   E2E_BABS        daftar bab dipisah koma (default "bab1,bab2"; proposal = bab1,bab2,bab3)
 *   E2E_PROJECT_ID  lanjutkan proyek yang sudah ada (tak buat proyek baru)
 */
import 'dotenv/config';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const API_BASE = (process.env.API_BASE || 'http://localhost:5056').replace(/\/+$/, '');
const SUMBER_DIR = process.env.SUMBER_UJI_DIR || path.resolve(process.cwd(), '..', 'sumber-uji');
const OUT_DIR = process.env.E2E_OUT_DIR || path.resolve(process.cwd(), 'e2e-out');
const BABS = (process.env.E2E_BABS || 'bab1,bab2')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const PROJECT_ID_LAMA = (process.env.E2E_PROJECT_ID || '').trim();

const JUDUL =
  'PENGARUH BUDAYA KERJA DIGITAL DAN BEBAN KERJA BERLEBIH TERHADAP KINERJA ASN MELALUI MOTIVASI KERJA DI SEKRETARIAT DAERAH KABUPATEN PALI';

const IDENTITAS = {
  nama: 'MUHAMMAD ARBI SYAPUTRA',
  nim: '255541040',
  kampus: 'UNIVERSITAS TRIDINANTI',
  jurusan: 'PROGRAM STUDI MAGISTER MANAJEMEN',
  fakultas: 'FAKULTAS EKONOMI DAN BISNIS',
};

const BAB1_HARAP = [
  'latar belakang',
  'identifikasi masalah',
  'pembatasan masalah',
  'perumusan masalah',
  'tujuan penelitian',
  'kegunaan penelitian',
];
const BAB2_HARAP = [
  'kajian teoritis',
  'hasil penelitian lain yang relevan',
  'kerangka berpikir',
  'hipotesis penelitian',
];
const BAB3_HARAP = [
  'desain penelitian',
  'tempat dan waktu penelitian',
  'populasi teknik sampling dan sampel',
  'rancangan penelitian',
  'definisi konseptual dan operasional variabel',
  'skala pengukuran data',
  'prosedur pengumpulan data',
  'teknik analisis data',
  'hipotesis statistik',
];
const LABEL_BAB: Record<string, string> = {
  bab1: 'Bab I',
  bab2: 'Bab II',
  bab3: 'Bab III',
  bab4: 'Bab IV',
  bab5: 'Bab V',
  lampiran: 'Lampiran',
};

/* ------------------------- util ------------------------- */

function wajib(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`[FATAL] env ${name} belum diset.`);
    process.exit(2);
  }
  return v;
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Baca semua .txt di folder sumber-uji → [{name, text}]. */
function bacaSumberWajib(): { name: string; text: string }[] {
  try {
    if (!fs.existsSync(SUMBER_DIR)) return [];
    return fs
      .readdirSync(SUMBER_DIR)
      .filter((f) => f.toLowerCase().endsWith('.txt'))
      .map((f) => ({
        name: f.replace(/\.txt$/i, ''),
        text: fs.readFileSync(path.join(SUMBER_DIR, f), 'utf8'),
      }));
  } catch {
    return [];
  }
}

/** Judul sub-bab tingkat-2 (N.M Judul) dari teks tersimpan. */
function subBab(teks: string): string[] {
  const out: string[] = [];
  for (const b of String(teks || '').split('\n')) {
    const m = b
      .replace(/^\s*(?:#{1,6}\s*)?(?:\*\*)?/, '')
      .replace(/\*\*\s*$/, '')
      .match(/^(\d+)\.(\d+)\s+(\S.*)$/);
    if (m) out.push(norm(m[3]));
  }
  return out;
}

const POLA_KUTIP_KURUNG =
  /\(([A-Z][\p{L}'’.\- ]{1,60}?)(?:,| et al\.?| dan | & )[^()\n]{0,60}?((?:19|20)\d\d)[a-z]?\)/gu;
const POLA_KUTIP_NARATIF =
  /([A-Z][\p{L}'’\-]+)(?:\s+(?:et al\.?|dkk\.?|dan\s+[A-Z][\p{L}'’\-]+|&\s+[A-Z][\p{L}'’\-]+))?\s+\(((?:19|20)\d\d)[a-z]?\)/gu;

/** Jumlah kutipan unik (surname|tahun) — meniru pemeriksa.service. */
function kutipanUnik(teks: string): number {
  const set = new Set<string>();
  for (const m of teks.matchAll(POLA_KUTIP_KURUNG)) set.add(`${norm(m[1].split(/[ ,]/)[0])}|${m[2]}`);
  for (const m of teks.matchAll(POLA_KUTIP_NARATIF)) set.add(`${norm(m[1])}|${m[2]}`);
  return set.size;
}

/** Hitung butir bernomor (1. 2. ...) di dalam sub-bab tertentu. */
function hitungButir(teks: string, judulSub: string): number {
  const lines = String(teks || '').split('\n');
  const key = norm(judulSub);
  let aktif = false;
  let n = 0;
  for (const l of lines) {
    const heading = l
      .replace(/^\s*(?:#{1,6}\s*)?(?:\*\*)?/, '')
      .replace(/\*\*\s*$/, '')
      .match(/^(\d+)\.(\d+)\s+(\S.*)$/);
    if (heading) {
      aktif = norm(heading[3]).startsWith(key);
      continue;
    }
    if (aktif && /^\s*\d+[.)]\s+\S/.test(l)) n++;
  }
  return n;
}

/** Tabel "Hasil Penelitian Relevan": baris tabel memuat 'persamaan' & 'perbedaan'. */
function adaTabelRelevan(teks: string): boolean {
  return String(teks || '')
    .split('\n')
    .some((l) => l.trim().startsWith('|') && l.toLowerCase().includes('persamaan') && l.toLowerCase().includes('perbedaan'));
}

type Ev = { lanjut: number; ganti: number; periksa: number; error?: string };

/** Jalankan SSE satu bab; kumpulkan chunk teks + event. */
async function streamBab(token: string, id: string, bab: string): Promise<{ teks: string; periksa: any[]; ev: Ev }> {
  const res = await fetch(`${API_BASE}/api/projects/${id}/generate-bab-stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ bab }),
  });
  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => '');
    throw new Error(`stream ${bab} HTTP ${res.status}: ${body.slice(0, 300)}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  const ev: Ev = { lanjut: 0, ganti: 0, periksa: 0 };
  const periksa: any[] = [];
  let buf = '';
  let teks = '';

  const proses = (blok: string) => {
    let nama = 'message';
    let data = '';
    for (const line of blok.split('\n')) {
      if (line.startsWith(':')) continue; // denyut
      if (line.startsWith('event:')) nama = line.slice(6).trim();
      else if (line.startsWith('data:')) data += line.slice(5).trim();
    }
    if (!data) return;
    let obj: any;
    try {
      obj = JSON.parse(data);
    } catch {
      return;
    }
    if (nama === 'chunk' && typeof obj.t === 'string') teks += obj.t;
    else if (nama === 'ganti' && typeof obj.teks === 'string') {
      ev.ganti++;
      teks = obj.teks;
    } else if (nama === 'lanjut') ev.lanjut++;
    else if (nama === 'periksa') {
      ev.periksa++;
      periksa.push(obj.temuan);
    } else if (nama === 'error') {
      ev.error = obj.error || 'error tak dikenal';
      throw new Error('SSE error: ' + ev.error);
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const blok = buf.slice(0, i);
      buf = buf.slice(i + 2);
      proses(blok);
    }
  }
  if (buf.trim()) proses(buf);
  return { teks, periksa, ev };
}

/* ------------------------- alur utama ------------------------- */

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const email = wajib('TEST_EMAIL');
  const password = wajib('TEST_PASSWORD');
  const url = wajib('SUPABASE_URL');
  const anon = wajib('SUPABASE_ANON_KEY');

  console.log('[1/6] Login Supabase… (email tersembunyi, panjang password tidak dicetak)');
  const sb = createClient(url, anon, { auth: { persistSession: false } });
  const { data: auth, error: eAuth } = await sb.auth.signInWithPassword({ email, password });
  if (eAuth || !auth.session?.access_token) throw new Error('Login gagal: ' + (eAuth?.message || 'tanpa access_token'));
  const token = auth.session.access_token;
  console.log('      OK. access_token diterima (tidak dicetak).');

  console.log('[2/6] Cek saldo kredit…');
  try {
    const r = await fetch(`${API_BASE}/api/credits/balance`, { headers: { Authorization: `Bearer ${token}` } });
    const j: any = await r.json();
    console.log('      saldo:', JSON.stringify(j));
  } catch (e: any) {
    console.log('      (gagal cek saldo, lanjut):', e.message);
  }

  const sumber = bacaSumberWajib();
  console.log(
    `[3/6] Sumber wajib: ${sumber.length} berkas .txt` + (sumber.length ? ` (${sumber.map((s) => s.name).join(', ')})` : ' (folder kosong/tidak ada — uji TANPA sumber wajib)'),
  );

  console.log('[4/6] Buat proyek…');
  let id: string;
  if (PROJECT_ID_LAMA) {
    id = PROJECT_ID_LAMA;
    console.log('      memakai proyek yang sudah ada (E2E_PROJECT_ID) =', id);
  } else {
    const rp = await fetch(`${API_BASE}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        judul: JUDUL,
        jenis: 'tesis_mmutp_pls',
        metode: 'Kuantitatif',
        tahap: 'proposal',
        identitas: IDENTITAS,
        custom_sources: sumber,
      }),
    });
    const jp: any = await rp.json();
    if (!rp.ok || !jp.item?.id) throw new Error('Buat proyek gagal: ' + JSON.stringify(jp).slice(0, 300));
    id = jp.item.id;
    console.log('      proyek id =', id);
  }

  const hasil: any = { id, judul: JUDUL, sumberUji: sumber.map((s) => s.name), API_BASE, babs: BABS, mulai: new Date().toISOString() };

  for (const bab of BABS) {
    console.log(`[5/6] Generate ${bab} (SSE)…`);
    const t0 = Date.now();
    const { teks, periksa, ev } = await streamBab(token, id, bab);
    const detik = Math.round((Date.now() - t0) / 1000);
    console.log(`      ${bab}: ${teks.length} karakter, ${detik}s, event lanjut=${ev.lanjut} ganti=${ev.ganti} periksa=${ev.periksa}`);
    hasil[bab] = { detik, panjang: teks.length, ev, periksaSSE: periksa, teks };
    fs.writeFileSync(path.join(OUT_DIR, `${id}-${bab}.txt`), teks, 'utf8');
  }

  console.log('[6/6] Ambil laporan pemeriksa (GET /periksa/:bab)…');
  const item = await (await fetch(`${API_BASE}/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const content = item?.item?.content || {};
  for (const bab of BABS) {
    const per = await (
      await fetch(`${API_BASE}/api/projects/${id}/periksa/${bab}`, { headers: { Authorization: `Bearer ${token}` } })
    ).json();
    const teks = String(content[bab] ?? hasil[bab]?.teks ?? '');
    const subs = subBab(teks);
    const temuan = per?.temuan || [];
    const lap = {
      bab,
      panjang: teks.length,
      subBab: subs,
      jumlahSubBab: subs.length,
      kutipanUnik: kutipanUnik(teks),
      butirRumusan: hitungButir(teks, 'perumusan masalah'),
      butirTujuan: hitungButir(teks, 'tujuan penelitian'),
      tabelPenelitianRelevan: bab === 'bab2' ? adaTabelRelevan(teks) : undefined,
      temuan,
    };
    hasil[bab] = { ...(hasil[bab] || {}), ...lap };
    fs.writeFileSync(path.join(OUT_DIR, `${id}-${bab}.periksa.json`), JSON.stringify(lap, null, 2), 'utf8');
  }
  hasil.selesai = new Date().toISOString();
  const outFile = path.join(OUT_DIR, `${id}-laporan.json`);
  fs.writeFileSync(outFile, JSON.stringify(hasil, null, 2), 'utf8');

  /* ------- ringkasan + evaluasi kriteria ------- */
  const cocokSemua = (subs: string[], harap: string[]) =>
    subs.length === harap.length && harap.every((h) => subs.some((s) => s === h || s.startsWith(h) || h.startsWith(s)));
  const kode = (bab: string) => ((hasil[bab]?.temuan || []) as any[]).map((t) => t.kode);
  const punya = (b: string) => BABS.includes(b);

  const kriteria: Record<string, boolean> = {};
  if (punya('bab1')) {
    kriteria['Bab I tepat 6 sub & sesuai template'] = cocokSemua(hasil.bab1.subBab, BAB1_HARAP);
    kriteria['Rumusan = Tujuan = 7'] = hasil.bab1.butirRumusan === 7 && hasil.bab1.butirTujuan === 7;
  }
  if (punya('bab2')) {
    kriteria['Bab II tepat 4 sub & sesuai template'] = cocokSemua(hasil.bab2.subBab, BAB2_HARAP);
    kriteria['Tabel Hasil Penelitian Relevan ada di Bab II'] = !!hasil.bab2.tabelPenelitianRelevan;
  }
  if (punya('bab3')) {
    kriteria['Bab III tepat 9 sub & sesuai template'] = cocokSemua(hasil.bab3.subBab, BAB3_HARAP);
    kriteria['Tabel kisi-kisi (dimensi/indikator) ada di Bab III'] = !kode('bab3').includes('tabel_hilang');
  }
  kriteria['Tidak ada bagian_ganda'] = BABS.every((b) => !kode(b).includes('bagian_ganda'));
  kriteria['Tidak ada struktur_hilang'] = BABS.every((b) => !kode(b).includes('struktur_hilang'));
  kriteria['Tidak ada kutipan_tak_dikenal'] = BABS.every((b) => !kode(b).includes('kutipan_tak_dikenal'));

  console.log('\n==================== LAPORAN RINGKAS ====================');
  console.log('Proyek id:', id);
  console.log('Bab diuji:', BABS.join(', '));
  console.log('Sumber wajib:', sumber.length ? sumber.map((s) => s.name).join(', ') : '(tidak ada — uji tanpa sumber wajib)');
  for (const bab of BABS) {
    const h = hasil[bab];
    if (!h) continue;
    console.log(`\n--- ${LABEL_BAB[bab] || bab} ---`);
    console.log('Sub-bab (' + h.jumlahSubBab + '):', (h.subBab || []).join(' | '));
    console.log(
      'Kutipan unik:',
      h.kutipanUnik,
      '| Butir rumusan:',
      h.butirRumusan,
      '| Butir tujuan:',
      h.butirTujuan,
      '| Tabel Relevan:',
      h.tabelPenelitianRelevan,
    );
    console.log('Temuan pemeriksa:', kode(bab).join(', ') || '(bersih)');
  }

  console.log('\n--- EVALUASI KRITERIA ---');
  let lulus = true;
  for (const [k, v] of Object.entries(kriteria)) {
    console.log(`${v ? 'LULUS ' : 'GAGAL '} ${k}`);
    if (!v) lulus = false;
  }
  console.log('\nKESIMPULAN:', lulus ? 'SEMUA KRITERIA LULUS' : 'ADA KRITERIA GAGAL (lihat di atas)');
  console.log('Laporan tersimpan di:', outFile);
  console.log('ID proyek (untuk dibersihkan nanti):', id);
}

main().catch((e) => {
  console.error('\n[GAGAL]', e?.message || e);
  process.exit(1);
});
