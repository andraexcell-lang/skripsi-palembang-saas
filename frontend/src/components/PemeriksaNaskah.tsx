'use client';
import { useEffect, useRef, useState } from 'react';
import { apiGet } from '@/lib/api';

type Temuan = { kode: string; tingkat: 'error' | 'peringatan' | 'info'; pesan: string; contoh?: string[] };

const WARNA: Record<string, string> = {
  error: 'border-accent-red/40 bg-accent-red/10',
  peringatan: 'border-amber-500/40 bg-amber-500/10',
  info: 'border-border-subtle bg-bg-surface',
};
const LABEL: Record<string, string> = { error: 'Perlu diperbaiki', peringatan: 'Periksa', info: 'Info' };

/** Pemeriksa naskah (tanpa AI, tanpa kredit): bab ganda, struktur, kutipan, tabel, panjang, angka tanpa sumber.
 *  Otomatis berjalan setelah generate selesai; tombol untuk memeriksa ulang manual. */
export default function PemeriksaNaskah({ id, bab, ada, sibuk }: { id: string; bab: string; ada: boolean; sibuk: boolean }) {
  const [temuan, setTemuan] = useState<Temuan[] | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState('');
  const [buka, setBuka] = useState(true);
  const sebelum = useRef(sibuk);

  async function periksa() {
    if (!ada) return;
    setMemuat(true); setGagal('');
    try {
      const r = await apiGet(`/api/projects/${id}/periksa/${bab}`);
      setTemuan(Array.isArray(r.temuan) ? r.temuan : []);
    } catch (e: any) { setGagal(e?.message || 'Pemeriksaan gagal'); }
    setMemuat(false);
  }

  // Ganti bab → bersihkan hasil lama
  useEffect(() => { setTemuan(null); setGagal(''); }, [bab, id]);
  // Generate selesai (sibuk true → false) → periksa otomatis
  useEffect(() => {
    if (sebelum.current && !sibuk && ada) void periksa();
    sebelum.current = sibuk;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sibuk]);

  if (!ada) return null;
  const jml = temuan?.length ?? 0;
  return (
    <div className="rounded-lg border border-border-subtle bg-bg-surface p-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setBuka((b) => !b)} className="font-semibold text-text-primary text-left">
          Pemeriksa naskah{temuan ? (jml ? ` — ${jml} temuan` : ' — tidak ada temuan') : ''}
        </button>
        <button type="button" onClick={periksa} disabled={memuat || sibuk} className="rounded-md border border-border-strong px-3 py-1 text-xs text-text-secondary hover:bg-bg-surface-hover disabled:opacity-50">
          {memuat ? 'Memeriksa…' : 'Periksa naskah'}
        </button>
      </div>
      {buka && gagal && <p className="mt-2 text-accent-red">{gagal}</p>}
      {buka && temuan && (
        <ul className="mt-3 space-y-2">
          {temuan.length === 0 && <li className="text-text-secondary">Tidak ada masalah terdeteksi oleh pemeriksa otomatis. Tetap baca dan verifikasi sumber secara manual.</li>}
          {temuan.map((t, i) => (
            <li key={i} className={`rounded-md border p-2 ${WARNA[t.tingkat] || WARNA.info}`}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">{LABEL[t.tingkat] || t.tingkat}</span>
              <p className="text-text-primary">{t.pesan}</p>
              {t.contoh && t.contoh.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-xs text-text-secondary">
                  {t.contoh.map((c, j) => <li key={j}>{c}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
