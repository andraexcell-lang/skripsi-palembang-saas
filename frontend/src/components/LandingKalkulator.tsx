'use client';

import { useState } from 'react';
import Link from 'next/link';

/** Biaya per bab mengikuti FEATURE_COSTS.bab = 10 di backend/src/services/credits.service.ts */
const PER_BAB = 10;

export default function LandingKalkulator() {
  const [bab, setBab] = useState(3);
  const kredit = bab * PER_BAB;

  return (
    <section className="lp-hitung" id="kredit">
      <div className="lp-shell">
        <div className="lp-calc">
          <div className="lp-calc-left">
            <h2 className="lp-display">Hitung dulu, baru bayar.</h2>
            <p className="lp-calc-sub">
              Geser jumlah bab yang ingin kamu susun. Kredit dipakai hanya saat hasil lolos
              pemeriksaan.
            </p>
            <div className="lp-range-row">
              <label htmlFor="bab">Jumlah bab</label>
              <output htmlFor="bab">{bab} bab</output>
            </div>
            <input
              type="range"
              id="bab"
              min={1}
              max={5}
              step={1}
              value={bab}
              onChange={(e) => setBab(Number(e.target.value))}
              className="lp-range"
            />
            <div className="lp-scale" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
          </div>

          <div className="lp-calc-right">
            <div>
              <p className="lp-calc-label">Perkiraan kredit</p>
              <p className="lp-calc-number">
                {kredit}
                <small>kredit</small>
              </p>
              <p className="lp-calc-note">
                {bab === 5
                  ? 'Setara 1 naskah penuh Bab I–V. Parafrase dan cek kemiripan memakai kredit yang sama.'
                  : `Setara 1 naskah dengan ${bab} bab. Parafrase dan cek kemiripan memakai kredit yang sama.`}
              </p>
              <p className="lp-calc-fine">
                Estimasi mengikuti aturan kredit yang berlaku saat ini (10 kredit per bab).
              </p>
            </div>
            <Link href="/dashboard" className="lp-btn lp-btn-light">
              Mulai dengan 3 kredit gratis <span className="lp-arr">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
