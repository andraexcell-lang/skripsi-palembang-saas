'use client';
import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import UserChip from "@/components/UserChip";
import ThemeToggle from "@/components/ThemeToggle";
import CreditBadge from "@/components/CreditBadge";
import { IcChat } from "@/components/EmptyState";
import { useFitur, terapkanFlags, fiturNyala } from "@/lib/fitur";
import { apiGet } from "@/lib/api";
import { supabase } from "@/lib/supabase";

const S = (d: string) => ({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, dangerouslySetInnerHTML: { __html: d } });
const Icon = ({ d }: { d: string }) => <svg width="18" height="18" className="shrink-0" {...S(d)} />;

const I = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  bulb: '<path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  pen: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  flask: '<path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>',
  docPlus: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  play: '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  card: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
  gift: '<rect x="3" y="8" width="18" height="12" rx="2" ry="2"/><path d="M12 8v12"/><path d="M19 8c0-1.66-1.34-3-3-3s-3 1.34-3 3"/><path d="M5 8c0-1.66 1.34-3 3-3s3 1.34 3 3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  admin: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="10" r="2"/>',
};

const KELAS_LINK = "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-text-secondary transition-colors hover:bg-bg-surface-hover hover:text-text-primary";
const KELAS_JUDUL = "px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-widest text-text-muted";

function Grup({ judul, dataFitur, children }: { judul: string; dataFitur?: string; children: ReactNode }) {
  return (
    <>
      <div className={KELAS_JUDUL} data-fitur={dataFitur}>
        {judul}
      </div>
      {children}
    </>
  );
}

/** Penjaga akses: token Supabase tersimpan di browser (localStorage), jadi pemeriksaan sisi-server
 *  (middleware) tidak mungkin. Tanpa sesi → langsung ke /login dan kerangka dashboard TIDAK dirender
 *  (data tetap dijaga backend lewat token; ini menutup akses ke tampilan tanpa login). */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'cek' | 'ok'>('cek');
  useEffect(() => {
    let batal = false;
    const ke = () => {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(`/login?next=${next}`);
    };
    supabase.auth.getSession().then(({ data }) => {
      if (batal) return;
      if (data.session) setStatus('ok'); else ke();
    }).catch(() => { if (!batal) ke(); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sesi) => { if (!sesi && !batal) ke(); });
    return () => { batal = true; sub.subscription.unsubscribe(); };
  }, []);
  if (status !== 'ok') {
    return <div className="flex h-screen items-center justify-center bg-bg-base text-sm text-text-muted">Memeriksa sesi…</div>;
  }
  return <DashboardShell>{children}</DashboardShell>;
}

function DashboardShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const flags = useFitur();
  const [isAdmin, setIsAdmin] = useState(false);

  // Sembunyikan menu yang dimatikan admin (tab Fitur di Dashboard Admin):
  // setiap menu punya data-fitur="<slug>" → flags[slug] === false → class 'hidden'.
  useEffect(() => { terapkanFlags(flags); }, [flags, pathname]);

  // Tautan "Dashboard Admin" hanya untuk akun plan admin (backend tetap penjaga utama)
  useEffect(() => {
    apiGet('/api/credits/balance').then((b: any) => setIsAdmin(b?.plan === 'admin')).catch(() => {});
  }, []);

  // Penanda halaman aktif di sidebar:
  // sorot menu sesuai route yang dibuka; hanya menu nav (di dalam .custom-scrollbar)
  // yang disorot — logo & chip kredit dikecualikan lewat scoping selektor ini.
  useEffect(() => {
    if (!pathname) return;
    const nav = document.querySelector('.custom-scrollbar');
    if (!nav) return;
    const tautan = nav.querySelectorAll<HTMLAnchorElement>('a[href^="/dashboard"]');
    tautan.forEach((a) => {
      const href = a.getAttribute('href') || '';
      const aktif =
        href === '/dashboard'
          ? pathname === '/dashboard'
          : pathname === href ||
            pathname.startsWith(href + '/') ||
            (href === '/dashboard/proyek' && pathname.startsWith('/dashboard/studio'));
      a.classList.toggle('bg-brand-primary/10', aktif);
      a.classList.toggle('text-brand-primary', aktif);
      a.classList.toggle('font-medium', aktif);
      a.classList.toggle('text-text-secondary', !aktif);
      a.classList.toggle('hover:text-text-primary', !aktif);
      a.classList.toggle('hover:bg-bg-surface-hover', !aktif);
      if (aktif) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }, [pathname]);

  // Tutup drawer saat Escape / pindah ke lebar desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);

  const simbol = (
    <span className="text-brand-primary">
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="4.5" y="4.5" width="23" height="23" transform="rotate(45 16 16)" stroke="#b08a5e" strokeWidth="1.4" />
        <rect x="9.5" y="9.5" width="13" height="13" transform="rotate(45 16 16)" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="16" cy="16" r="2.1" fill="currentColor" />
      </svg>
    </span>
  );

  return (
    <div className="flex h-screen bg-bg-base text-text-primary overflow-hidden font-sans flex-col lg:flex-row">
      {/* Header sempit (mobile/tablet) — logo + kredit + hamburger */}
      <div className="flex shrink-0 items-center justify-between border-b border-border-subtle bg-bg-surface px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          {simbol}
          <span className="leading-none">
            <span className="block font-display text-base font-semibold tracking-tight">
              Skripsi<span className="text-brand-primary">Plg</span>
            </span>
            <span className="mt-0.5 block text-[0.36rem] font-bold uppercase tracking-[0.1em] text-text-muted">
              Independent Research &amp; Consulting
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/kredit" className="inline-flex items-center py-1.5 -my-1.5" title="Sisa kredit AI">
            <CreditBadge />
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="sidebar-utama"
            onClick={() => setOpen((v) => !v)}
            className="p-2 -m-1 text-text-secondary hover:text-text-primary"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      {/* Overlay drawer (mobile) */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`${open ? 'block' : 'hidden'} fixed inset-0 z-30 bg-black/40 lg:hidden`}
      />

      {/* Sidebar — off-canvas di <lg, stasioner di ≥lg */}
      <aside
        id="sidebar-utama"
        onClick={() => setOpen(false)}
        className={`${open ? 'flex translate-x-0' : 'hidden -translate-x-full'} w-64 shrink-0 bg-bg-surface border-r border-border-subtle flex-col justify-between h-full transition-transform duration-300 ease-in-out fixed inset-y-0 left-0 z-40 lg:static lg:z-auto lg:translate-x-0 lg:flex`}
      >
        {/* Top Section */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-subtle px-5 py-3">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            {simbol}
            <span className="leading-none">
              <span className="block font-display text-lg font-semibold tracking-tight">
                Skripsi<span className="text-brand-primary">Plg</span>
              </span>
              <span className="mt-1 block text-[0.4rem] font-bold uppercase tracking-[0.12em] text-text-muted">
                Independent Research &amp; Consulting
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={(e) => { e.stopPropagation(); setOpen(false); }}
            className="text-text-secondary hover:text-text-primary lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><polyline points="15 3 15 21"></polyline><polyline points="9 9 12 12 9 15"></polyline></svg>
          </button>
        </div>

        {/* Kredit */}
        <div className="px-4 pt-3 shrink-0">
          <Link href="/dashboard/kredit" className="flex w-full items-center justify-center">
            <CreditBadge />
          </Link>
        </div>

        {/* Scrollable Nav Menu */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-3 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-brand-primary/10 text-brand-primary font-medium text-sm">
            <Icon d={I.home} />
            Beranda
          </Link>

          <Grup judul="NASKAH">
            <Link href="/dashboard/proyek" data-fitur="proyek" className={KELAS_LINK}>
              <Icon d={I.doc} />
              Proyek Penelitian
            </Link>
            <Link href="/dashboard/lanjutkan" data-fitur="lanjutkan" className={KELAS_LINK}>
              <Icon d={I.upload} />
              Lanjutkan Skripsi
            </Link>
            <Link href="/dashboard/brainstorming" data-fitur="brainstorming" className={KELAS_LINK}>
              <Icon d={I.bulb} />
              Brainstorming Judul
            </Link>
            <Link href="/dashboard/kelayakan" data-fitur="kelayakan" className={KELAS_LINK}>
              <Icon d={I.shield} />
              Kelayakan Judul
            </Link>
            <Link href="/dashboard/novelty" data-fitur="novelty" className={KELAS_LINK}>
              <Icon d={I.star} />
              Temukan Novelty
            </Link>
            <Link href="/dashboard/artikel-sinta" data-fitur="artikel-sinta" className={KELAS_LINK}>
              <Icon d={I.doc} />
              Artikel Sinta
            </Link>
            <Link href="/dashboard/artikel-scopus" data-fitur="artikel-scopus" className={KELAS_LINK}>
              <Icon d={I.info} />
              Artikel Scopus
            </Link>
            <Link href="/dashboard/ai-writer" data-fitur="ai-writer" className={KELAS_LINK}>
              <Icon d={I.pen} />
              AI Writer
            </Link>
            <Link href="/dashboard/karil" data-fitur="karil" className={KELAS_LINK}>
              <Icon d={I.doc} />
              Karil UT
            </Link>
            <Link href="/dashboard/tuton" data-fitur="tuton" className={KELAS_LINK}>
              <Icon d={I.book} />
              Tuton UT
            </Link>
          </Grup>

          <Grup judul="DATA">
            <Link href="/dashboard/olah-data" data-fitur="olah-data" className={KELAS_LINK}>
              <Icon d={I.chart} />
              Olah Data
            </Link>
            <Link href="/dashboard/generate-ppt" data-fitur="generate-ppt" className={KELAS_LINK}>
              <Icon d={I.grid} />
              Generate PPT
            </Link>
          </Grup>

          <Grup judul="PUSTAKA">
            <Link href="/dashboard/artikel" data-fitur="artikel" className={KELAS_LINK}>
              <Icon d={I.search} />
              Cari Artikel
            </Link>
          </Grup>

          <Grup judul="PEMERIKSAAN">
            <Link href="/dashboard/plagiasi" data-fitur="plagiasi" className={KELAS_LINK}>
              <Icon d={I.shieldCheck} />
              Cek Plagiasi
            </Link>
            <Link href="/dashboard/parafrase" data-fitur="parafrase" className={KELAS_LINK}>
              <Icon d={I.quote} />
              Parafrase
            </Link>
            <Link href="/dashboard/rapihkan" data-fitur="rapihkan" className={KELAS_LINK}>
              <Icon d={I.moon} />
              Rapihkan Skripsi
            </Link>
            <Link href="/dashboard/lab-revisi" data-fitur="lab-revisi" className={KELAS_LINK}>
              <Icon d={I.flask} />
              Lab Revisi
            </Link>
          </Grup>

          <Grup judul="SIDANG">
            <Link href="/dashboard/simulasi" data-fitur="simulasi" className={KELAS_LINK}>
              <Icon d={I.docPlus} />
              Simulasi Sidang
            </Link>
          </Grup>

          <Grup judul="PENDAMPINGAN" dataFitur="tutorial">
            <Link href="/dashboard/asisten" data-fitur="asisten" className={KELAS_LINK}>
              <Icon d={I.chat} />
              Asisten SkripsiPlg
            </Link>
            <Link href="/dashboard/tutorial" data-fitur="tutorial" className={KELAS_LINK}>
              <Icon d={I.play} />
              Tutorial
            </Link>
            <a
              href="/download/SkripsiPalembangSetup-latest.exe"
              download
              className={KELAS_LINK}
            >
              <Icon d={I.download} />
              <span className="flex-1">Plugin Word</span>
              <span className="rounded bg-brand-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand-primary">v1.1.2</span>
            </a>
          </Grup>

          <Grup judul="AKUN">
            <Link href="/dashboard/kredit" className={KELAS_LINK}>
              <Icon d={I.folder} />
              Riwayat Kredit
            </Link>
            <Link href="/dashboard/billing" className={KELAS_LINK}>
              <Icon d={I.card} />
              Billing
            </Link>
            <Link href="/dashboard/affiliate" className={KELAS_LINK}>
              <Icon d={I.gift} />
              Affiliate
            </Link>
            <Link href="/dashboard/pengaturan" className={KELAS_LINK}>
              <Icon d={I.gear} />
              Pengaturan
            </Link>
            {isAdmin && (
              <Link href="/dashboard/admin" className={KELAS_LINK}>
                <Icon d={I.admin} />
                Dashboard Admin
              </Link>
            )}
          </Grup>
          <div className="h-4"></div>
        </div>

        {/* Bottom Section */}
        <div className="p-4 border-t border-border-subtle space-y-4 shrink-0 bg-bg-surface">
          <ThemeToggle />
          <UserChip />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {children}
      </main>

      {/* FAB: "Buka asisten" 48px, disembunyikan di halaman asisten (redundan)
          dan saat fitur asisten dimatikan admin. */}
      {fiturNyala(flags, 'asisten') && pathname !== '/dashboard/asisten' && (
        <Link
          href="/dashboard/asisten"
          aria-label="Buka asisten"
          className="fixed bottom-6 right-6 z-20 flex size-12 items-center justify-center rounded-full bg-brand-primary text-white shadow-lg transition-colors hover:bg-brand-primary-hover"
        >
          <IcChat />
        </Link>
      )}
    </div>
  );
}
