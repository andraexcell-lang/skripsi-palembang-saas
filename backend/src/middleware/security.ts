import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { AuthRequest } from './auth';

/** Header keamanan dasar (tanpa dependensi tambahan). */
export const headerAman = (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  next();
};

/** CORS: bila CORS_ORIGINS (daftar dipisah koma) atau FRONTEND_URL diset → hanya origin itu
 *  (+ localhost saat non-production). Bila keduanya kosong → perilaku lama (semua origin) + peringatan,
 *  supaya deploy yang belum mengisi env tidak tiba-tiba putus. Token memakai header Bearer
 *  (bukan cookie), jadi CORS longgar bukan celah data, tetapi tetap sebaiknya dibatasi. */
export function corsAman() {
  const daftar = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
    .split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
  const exposedHeaders = ['X-Rapih-Ringkasan', 'X-Rapi-Stat', 'Content-Disposition'];
  if (!daftar.length) {
    console.warn('[keamanan] CORS_ORIGINS/FRONTEND_URL belum diset → CORS terbuka untuk semua origin.');
    return cors({ exposedHeaders });
  }
  return cors({
    exposedHeaders,
    origin(origin, cb) {
      if (!origin) return cb(null, true); // curl/server-ke-server/plugin Word (tanpa Origin)
      if (daftar.includes(origin.replace(/\/$/, ''))) return cb(null, true);
      if (process.env.NODE_ENV !== 'production' && /^https?:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, true);
      return cb(null, false);
    },
  });
}

/** Pembatas laju sederhana di memori (per proses). kunci: IP (default) atau userId. */
export function batasLaju(opsi: { maks: number; menit: number; kunci?: 'ip' | 'user'; pesan?: string }) {
  const jendela = opsi.menit * 60_000;
  const hit = new Map<string, { n: number; reset: number }>();
  setInterval(() => { const t = Date.now(); for (const [k, v] of hit) if (v.reset < t) hit.delete(k); }, 60_000).unref();
  return (req: Request, res: Response, next: NextFunction) => {
    const id = opsi.kunci === 'user' ? ((req as AuthRequest).userId || req.ip || '-') : (req.ip || '-');
    const t = Date.now();
    const e = hit.get(id);
    if (!e || e.reset < t) { hit.set(id, { n: 1, reset: t + jendela }); return next(); }
    if (++e.n > opsi.maks) {
      res.setHeader('Retry-After', String(Math.ceil((e.reset - t) / 1000)));
      return res.status(429).json({ error: opsi.pesan || 'Terlalu banyak permintaan. Coba lagi sebentar.' });
    }
    next();
  };
}
