/** Uji perbaikan keamanan: tanda tangan webhook & pembatas laju. Jalankan: npx tsx tests/keamanan.test.ts */
import { createHash } from 'crypto';
let gagal = 0;
const cek = (n: string, ok: boolean) => { console.log(`${ok ? 'OK  ' : 'GAGAL'} ${n}`); if (!ok) gagal++; };

(async () => {
  // 1) Tanpa server key: tanda tangan "valid" yang dipalsukan harus DITOLAK
  delete process.env.MIDTRANS_SERVER_KEY;
  let m: any = await import('../src/services/midtrans.service');
  const palsu = createHash('sha512').update('ORD1' + '200' + '1000.00' + '').digest('hex');
  cek('tanpa server key: tanda tangan palsu ditolak', m.verifySignature('ORD1', '200', '1000.00', palsu) === false);

  // 2) Dengan server key: benar diterima, salah ditolak
  process.env.MIDTRANS_SERVER_KEY = 'kunci-uji';
  delete require.cache[require.resolve('../src/services/midtrans.service')];
  m = require('../src/services/midtrans.service');
  const benar = createHash('sha512').update('ORD1' + '200' + '1000.00' + 'kunci-uji').digest('hex');
  cek('server key ada: tanda tangan benar diterima', m.verifySignature('ORD1', '200', '1000.00', benar) === true);
  cek('server key ada: nominal diubah ditolak', m.verifySignature('ORD1', '200', '9999.00', benar) === false);
  cek('signature bukan hex ditolak', m.verifySignature('ORD1', '200', '1000.00', 'zzzz') === false);

  // 3) Pembatas laju
  const { batasLaju } = await import('../src/middleware/security');
  const mw = batasLaju({ maks: 3, menit: 1 });
  const kode: number[] = [];
  const res: any = { setHeader() {}, status(c: number) { kode.push(c); return this; }, json() { return this; } };
  for (let i = 0; i < 5; i++) mw({ ip: '1.2.3.4' } as any, res, () => kode.push(200));
  cek('batas laju: 3 lolos lalu 429', kode.join(',') === '200,200,200,429,429');
  const kode2: number[] = [];
  mw({ ip: '9.9.9.9' } as any, res, () => kode2.push(200));
  cek('batas laju: IP lain tidak terdampak', kode2[0] === 200);

  console.log(gagal ? `\n${gagal} uji GAGAL` : '\nSemua uji keamanan lolos');
  process.exit(gagal ? 1 : 0);
})();
