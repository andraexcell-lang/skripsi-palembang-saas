import { buatPromptBabMmutp, ATURAN_MMUTP } from '../src/services/mmutp.service';
let gagal = 0;
const cek = (n: string, ok: boolean) => { console.log(ok ? `OK   ${n}` : `GAGAL ${n}`); if (!ok) gagal++; };
cek('ATURAN memuat ALUR PENYUSUNAN (a)-(e)', ['ALUR PENYUSUNAN', '(a) Basis', '(b) KUTIPAN BUKU', '(c) SELURUH jurnal', '(d) Faktor', '(e) Dimensi'].every((x) => ATURAN_MMUTP.includes(x)));
cek('sitasi sekunder "dalam" diatur', ATURAN_MMUTP.includes('sitasi sekunder jujur'));
void buatPromptBabMmutp;
console.log(gagal ? `\n${gagal} uji GAGAL` : '\nSemua uji alur lolos');
process.exit(gagal ? 1 : 0);
