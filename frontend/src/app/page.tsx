import Link from "next/link";
import LandingKalkulator from "@/components/LandingKalkulator";

const NAV = [
  { label: "Cara kerja", href: "#alur" },
  { label: "Ruang kerja", href: "#ruang-kerja" },
  { label: "Kredit", href: "#kredit" },
  { label: "Cari Artikel", href: "/dashboard/artikel" },
  { label: "Pendamping Sidang", href: "/dashboard/simulasi" },
  { label: "Tentang", href: "#tentang" },
  { label: "FAQ", href: "#faq" },
];

const LANGKAH = [
  {
    num: "01",
    judul: "Masukkan data",
    teks: "Unggah hasil olah data, daftar pustaka, dan pedoman kampusmu.",
  },
  {
    num: "02",
    judul: "Susun kerangka",
    teks: "Bab, sub-bab, dan tabel dipetakan sebelum satu kalimat pun ditulis.",
  },
  {
    num: "03",
    judul: "Tulis & periksa",
    teks: "Setiap klaim dicek ke data. Angka yang tidak ada di sumber ditolak.",
  },
  {
    num: "04",
    judul: "Ekspor",
    teks: "DOCX siap bimbingan: Times New Roman 12, spasi 1,5, margin 4-4-3-3.",
  },
];

const PRINSIP = [
  {
    tag: "01 / Bukti",
    judul: "Angka harus punya sumber",
    teks: "Nilai t, sig., dan rata-rata diambil dari berkas olah data. Kalau tidak ada, sistem menolak menuliskannya.",
  },
  {
    tag: "02 / Jejak",
    judul: "Sitasi bisa dibuka",
    teks: "Setiap rujukan terhubung ke daftar pustaka dan DOI-nya. Kamu bisa memeriksa sebelum pembimbing bertanya.",
  },
  {
    tag: "03 / Kendali",
    judul: "Naskah tetap milikmu",
    teks: "Setiap bagian bisa disunting, dibuat ulang, atau dikembalikan ke versi sebelumnya. Tidak ada yang terkunci.",
  },
];

const FAQ = [
  {
    tanya: "Apakah naskahnya bisa langsung dipakai?",
    jawab:
      "Naskah diekspor sebagai DOCX yang mengikuti format umum kampus. Kamu tetap perlu membaca ulang, menyesuaikan gaya bahasa, dan memverifikasi setiap angka sebelum menyerahkannya ke pembimbing.",
  },
  {
    tanya: "Dari mana angka di Bab IV berasal?",
    jawab:
      "Dari berkas olah data yang kamu unggah sendiri. Sistem tidak mengarang nilai statistik; klaim yang tidak punya sumber akan ditandai untuk diperiksa.",
  },
  {
    tanya: "Bagaimana perhitungan kreditnya?",
    jawab:
      "Satu bab memakai 10 kredit, dan kredit baru dipotong saat hasil lolos pemeriksaan. Parafrase dan cek kemiripan memakai kredit terpisah sesuai tarif fiturnya.",
  },
  {
    tanya: "Apakah ini menjamin kelulusan?",
    jawab:
      "Tidak. SkripsiPlg membantu menjaga konsistensi antara data, teori, dan tulisan. Keputusan dan tanggung jawab akademik tetap ada di tanganmu.",
  },
];

function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect
        x="4.5"
        y="4.5"
        width="23"
        height="23"
        transform="rotate(45 16 16)"
        stroke="#b08a5e"
        strokeWidth="1.4"
      />
      <rect
        x="9.5"
        y="9.5"
        width="13"
        height="13"
        transform="rotate(45 16 16)"
        stroke="var(--primary)"
        strokeWidth="1.4"
      />
      <circle cx="16" cy="16" r="2.1" fill="var(--primary)" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="lp min-h-screen">
      <header className="lp-head">
        <div className="lp-shell flex items-center justify-between gap-6 py-4">
          <Link href="/" className="flex items-center gap-3" aria-label="SkripsiPlg, beranda">
            <BrandMark className="size-8 shrink-0" />
            <span className="leading-none">
              <span className="lp-display block text-xl font-semibold tracking-tight md:text-[1.32rem]">
                Skripsi<span className="text-brand-primary">Plg</span>
              </span>
              <span className="mt-1 block whitespace-nowrap text-[0.5rem] font-bold uppercase tracking-[0.14em] text-text-muted">
                Independent Research &amp; Consulting
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 xl:flex" aria-label="Navigasi utama">
            {NAV.map((n) => (
              <a
                key={n.label}
                href={n.href}
                className="whitespace-nowrap text-[0.84rem] font-medium text-text-secondary transition-colors hover:text-brand-primary"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 sm:flex">
            <Link
              href="/login"
              className="whitespace-nowrap text-sm font-semibold text-text-primary transition-colors hover:text-brand-primary"
            >
              Masuk
            </Link>
            <Link href="/dashboard" className="lp-btn lp-btn-sm">
              Mulai menulis
            </Link>
          </div>
        </div>

        {/* Navigasi gulir untuk layar sempit */}
        <nav
          className="lp-shell -mt-1 flex gap-4 overflow-x-auto pb-3 xl:hidden"
          aria-label="Navigasi utama (layar kecil)"
        >
          {NAV.map((n) => (
            <a
              key={n.label}
              href={n.href}
              className="whitespace-nowrap text-xs font-semibold text-text-secondary transition-colors hover:text-brand-primary"
            >
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="lp-shell grid items-center gap-10 py-12 lg:grid-cols-[1.06fr_.94fr] lg:gap-16 lg:py-20">
          <div>
            <p className="lp-eyebrow">Alat bantu penulisan ilmiah</p>
            <h1 className="lp-display mb-6 text-[clamp(2.7rem,6vw,4.5rem)] leading-[1.04] tracking-[-0.032em]">
              Naskah yang tumbuh dari <em className="text-brand-primary">data</em>, bukan
              tebakan.
            </h1>
            <p className="mb-8 max-w-[33rem] text-[1.08rem] text-text-secondary">
              SkripsiPlg menyusun Bab I–V dari data penelitian dan pustaka yang kamu masukkan
              sendiri. Setiap angka bisa dilacak, setiap sitasi bisa dibuka.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/register" className="lp-btn">
                Mulai dengan data <span className="lp-arr">→</span>
              </Link>
              <a href="#ruang-kerja" className="lp-btn lp-btn-ghost">
                Lihat ruang kerja
              </a>
            </div>
            <ul className="mt-7 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
              {["3 kredit gratis", "Tanpa kartu kredit", "Ekspor DOCX siap bimbingan"].map(
                (item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[0.8rem] font-semibold text-text-secondary"
                  >
                    <span className="font-extrabold text-success">✓</span>
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] px-2.5 pb-6 pt-4">
            <div
              className="lp-paper"
              role="img"
              aria-label="Contoh halaman Bab IV dengan angka yang cocok dengan olah data"
            >
              <span className="lp-paper-meta">Draf 3 · 14:20</span>
              <h3>
                BAB IV
                <br />
                HASIL DAN PEMBAHASAN
              </h3>
              <p>
                Pengujian hipotesis pertama menunjukkan nilai t-hitung sebesar 2,45 dengan
                signifikansi 0,015, sehingga H0 ditolak pada taraf 5 persen{" "}
                <span className="cite">(Sugiyono, 2021)</span>.
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Hipotesis</th>
                    <th>t</th>
                    <th>Sig.</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>H1</td>
                    <td>2,45</td>
                    <td>0,015</td>
                  </tr>
                  <tr>
                    <td>H2</td>
                    <td>3,08</td>
                    <td>0,002</td>
                  </tr>
                </tbody>
              </table>
              <p>Hasil ini sejalan dengan kajian teori pada Bab II yang kamu lampirkan.</p>
            </div>

            <span className="lp-chip" style={{ top: "11%", left: "-2%" }}>
              <b>✓</b> t = 2,45 cocok dengan data
            </span>
            <span className="lp-chip" style={{ right: "-2%", top: "74%" }}>
              <b>✓</b> 12/12 sitasi terverifikasi
            </span>
            <span className="lp-chip" style={{ left: "4%", bottom: "7%" }}>
              Bab <span className="num">4</span> / 5 · 86%
            </span>
          </div>
        </section>

        {/* ---------- Alur ---------- */}
        <section id="alur" className="border-t border-border-strong pb-14 pt-6 lg:pb-20">
          <div className="lp-shell">
            <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="lp-display max-w-[18ch] text-[clamp(1.7rem,3vw,2.45rem)] leading-[1.12] tracking-[-0.02em]">
                Empat langkah, satu naskah utuh.
              </h2>
              <p className="max-w-[38ch] text-[0.93rem] text-text-secondary">
                Kamu memegang data dan keputusan. Sistem mengurus kerangka, penomoran, dan
                konsistensi antar bab.
              </p>
            </div>

            <ol className="lp-flow grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
              {LANGKAH.map((l) => (
                <li key={l.num}>
                  <span className="num">{l.num}</span>
                  <h3 className="mb-2 text-[0.97rem] font-bold tracking-[-0.01em]">{l.judul}</h3>
                  <p className="m-0 text-[0.85rem] leading-relaxed text-text-secondary">{l.teks}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Ruang kerja ---------- */}
        <section id="ruang-kerja" className="lp-night py-16 lg:py-24">
          <div className="lp-shell relative">
            <p className="lp-eyebrow">Ruang kerja</p>
            <h2 className="lp-display mb-3 max-w-[20ch] text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.1] tracking-[-0.022em]">
              Satu meja untuk naskah, data, dan pustaka.
            </h2>
            <p className="mb-9 max-w-[46ch] text-[0.95rem] text-[#a9b8ad]">
              Bukan tumpukan kartu fitur. Semua yang kamu butuhkan untuk satu bab ada di layar
              yang sama.
            </p>

            <div className="lp-app" aria-label="Pratinjau antarmuka ruang kerja">
              <aside className="lp-rail">
                <div className="lp-app-logo">
                  <i />
                  Ruang Tulis
                </div>
                {["Naskah", "Data", "Pustaka", "Riwayat"].map((item, i) => (
                  <div
                    key={item}
                    className="lp-rail-item"
                    data-aktif={i === 0 ? "true" : "false"}
                  >
                    <span className="lp-rail-dot" />
                    {item}
                  </div>
                ))}
              </aside>

              <div className="lp-app-doc">
                <div className="lp-app-bar">
                  <b>Bab IV — Hasil dan Pembahasan</b>
                  <span className="lp-pill">Lolos periksa</span>
                </div>
                <div className="lp-doc">
                  <p className="lp-doc-h">4.1 Uji Hipotesis</p>
                  <p>
                    Pengujian hipotesis pertama menunjukkan nilai t-hitung sebesar{" "}
                    <span className="hl">2,45</span> dengan signifikansi{" "}
                    <span className="hl">0,015</span>, sehingga H0 ditolak pada taraf 5 persen.
                  </p>
                  <table>
                    <thead>
                      <tr>
                        <th>Hipotesis</th>
                        <th>t-hitung</th>
                        <th>Sig.</th>
                        <th>Keputusan</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>H1</td>
                        <td>2,45</td>
                        <td>0,015</td>
                        <td>Ditolak</td>
                      </tr>
                      <tr>
                        <td>H2</td>
                        <td>3,08</td>
                        <td>0,002</td>
                        <td>Ditolak</td>
                      </tr>
                    </tbody>
                  </table>
                  <p>Hasil ini sejalan dengan kajian teori pada Bab II yang kamu lampirkan.</p>
                </div>
              </div>

              <aside className="lp-check-pane">
                <p className="lp-check-title">Pemeriksaan</p>
                {[
                  "Angka cocok dengan olah data",
                  "12 sitasi terverifikasi",
                  "Format TNR 12 · spasi 1,5",
                  "1 klaim perlu rujukan",
                ].map((item, i) => (
                  <div key={item} className="lp-check" data-ok={i === 3 ? "false" : "true"}>
                    {item}
                  </div>
                ))}
              </aside>
            </div>
          </div>
        </section>

        {/* ---------- Prinsip ---------- */}
        <section className="py-16 lg:py-24">
          <div className="lp-shell">
            <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="lp-display max-w-[18ch] text-[clamp(1.7rem,3vw,2.45rem)] leading-[1.12] tracking-[-0.02em]">
                Yang kami janjikan, dan yang tidak.
              </h2>
              <p className="max-w-[38ch] text-[0.93rem] text-text-secondary">
                Alat ini tidak menjamin kelulusan. Ia menjaga agar tulisanmu konsisten dengan
                bukti yang kamu punya.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {PRINSIP.map((p) => (
                <article key={p.tag} className="lp-principle">
                  <span className="tag">{p.tag}</span>
                  <h3 className="mb-2 text-base font-bold tracking-[-0.01em]">{p.judul}</h3>
                  <p className="m-0 text-[0.86rem] text-text-secondary">{p.teks}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Kredit ---------- */}
        <LandingKalkulator />

        {/* ---------- Tentang ---------- */}
        <section id="tentang" className="border-t border-border-subtle py-14 lg:py-20">
          <div className="lp-shell grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="lp-eyebrow">Tentang</p>
              <h2 className="lp-display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.12] tracking-[-0.02em]">
                Independent research &amp; consulting untuk penulis ilmiah.
              </h2>
            </div>
            <div className="space-y-4 text-[0.95rem] leading-relaxed text-text-secondary">
              <p>
                SkripsiPlg dibangun untuk mahasiswa S1–S3 yang ingin menulis lebih cepat tanpa
                kehilangan jejak bukti. Fokus kami sederhana: membuat data, teori, dan naskah
                berbicara dalam bahasa yang sama.
              </p>
              <p>
                Kami tidak menjual jalan pintas. Kami menyediakan meja kerja: tempat kamu
                mengunggah sumber, menyusun argumen, dan memeriksa hasil sebelum dibawa ke
                pembimbing.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/register" className="lp-btn">
                  Buat akun <span className="lp-arr">→</span>
                </Link>
                <a href="#faq" className="lp-btn lp-btn-ghost">
                  Baca FAQ
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="pb-16 lg:pb-24">
          <div className="lp-shell max-w-3xl">
            <p className="lp-eyebrow">FAQ</p>
            <h2 className="lp-display mb-8 text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.12] tracking-[-0.02em]">
              Pertanyaan yang sering diajukan.
            </h2>
            <div className="lp-faq divide-y divide-border-subtle border-y border-border-subtle">
              {FAQ.map((f) => (
                <details key={f.tanya} className="group py-4">
                  <summary className="flex items-center justify-between gap-4 text-left text-[0.95rem] font-semibold text-text-primary">
                    {f.tanya}
                    <span className="tanda shrink-0 text-lg font-normal text-brand-primary transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-text-secondary">
                    {f.jawab}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CTA akhir ---------- */}
        <section className="lp-final py-16 lg:py-20">
          <div className="lp-shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="lp-display max-w-[22ch] text-[clamp(1.8rem,3.6vw,2.9rem)] leading-[1.1] tracking-[-0.025em]">
                Siapkan datanya. Kami bantu sisanya.
              </h2>
              <p className="mt-3 text-[0.92rem] text-white/70">
                Mulai dari satu bab. Lihat sendiri apakah hasilnya masuk akal.
              </p>
            </div>
            <Link href="/dashboard" className="lp-btn shrink-0">
              Buka ruang tulis <span className="lp-arr">→</span>
            </Link>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-border-subtle bg-bg-base py-12">
        <div className="lp-shell">
          <div className="grid gap-10 border-b border-border-subtle pb-9 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Link href="/" className="flex items-center gap-2.5" aria-label="SkripsiPlg, beranda">
                <BrandMark className="size-7 shrink-0" />
                <span className="lp-display text-lg font-semibold tracking-tight">
                  Skripsi<span className="text-brand-primary">Plg</span>
                </span>
              </Link>
              <p className="mt-3 max-w-[34ch] text-[0.82rem] text-text-secondary">
                Independent Research &amp; Consulting untuk mahasiswa S1–S3 — naskah yang bisa
                dipertanggungjawabkan.
              </p>
            </div>

            <div>
              <h4 className="mb-3 text-[0.64rem] font-bold uppercase tracking-[0.17em] text-text-muted">
                Produk
              </h4>
              {[
                { label: "Cara kerja", href: "#alur" },
                { label: "Ruang kerja", href: "#ruang-kerja" },
                { label: "Kredit", href: "#kredit" },
              ].map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="mb-2 block text-[0.84rem] text-text-primary hover:text-brand-primary"
                >
                  {l.label}
                </a>
              ))}
            </div>

            <div>
              <h4 className="mb-3 text-[0.64rem] font-bold uppercase tracking-[0.17em] text-text-muted">
                Fitur
              </h4>
              {[
                { label: "Cari Artikel", href: "/dashboard/artikel" },
                { label: "Pendamping Sidang", href: "/dashboard/simulasi" },
                { label: "Cek Plagiasi", href: "/dashboard/plagiasi" },
              ].map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="mb-2 block text-[0.84rem] text-text-primary hover:text-brand-primary"
                >
                  {l.label}
                </Link>
              ))}
            </div>

            <div>
              <h4 className="mb-3 text-[0.64rem] font-bold uppercase tracking-[0.17em] text-text-muted">
                Lainnya
              </h4>
              {[
                { label: "Tentang", href: "#tentang" },
                { label: "FAQ", href: "#faq" },
                { label: "Masuk", href: "/login" },
              ].map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="mb-2 block text-[0.84rem] text-text-primary hover:text-brand-primary"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-5 text-[0.74rem] text-text-muted">
            <span>© 2026 SkripsiPlg</span>
            <span>Independent Research &amp; Consulting</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
