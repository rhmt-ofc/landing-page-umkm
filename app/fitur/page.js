import Script from 'next/script';
import { q, getSettings } from '../../lib/db';
import { esc, asset, link, navbar, headTags } from '../components/public/helpers';
import { FITUR_CSS } from '../components/public/fitur-css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `Katalog Fitur Lengkap: ${s.site_title ?? 'UMKM Digital'}`,
    description: 'Spesifikasi teknis lengkap pembuatan website top-up game otomatis, multi-supplier, dan payment gateway.',
    icons: { icon: asset(s.site_favicon ?? 'assets/images/logo.svg') },
  };
}

const BASE_CATS = {
  transaksi: ['Transaksi & Otomasi', 'Pemrosesan pesanan 24 jam nonstop terhubung langsung ke API multi-supplier.'],
  pembayaran: ['Pembayaran', 'Menerima pembayaran QRIS instan, Virtual Account, dan gerai retail tanpa rekonsiliasi manual.'],
  supplier: ['Produk & Supplier', 'Katalog game terlengkap dengan failover multi-supplier dan markup keuntungan otomatis.'],
  marketing: ['Toko & Marketing', 'Branding mandiri dengan domain sendiri, kupon promosi, dan banner event turnamen.'],
  reseller: ['Member & Reseller', 'Tingkatan harga berjenjang untuk reseller VIP dan jalur koneksi Host-to-Host (H2H).'],
  laporan: ['Laporan & Analitik', 'Pantau omset harian, mutasi saldo, kalkulasi laba bersih, dan ekspor data ke Excel.'],
};
const pad = (n) => String(n).padStart(2, '0');

export default async function Page() {
  const [s, ef] = await Promise.all([
    getSettings(),
    q('SELECT * FROM expanded_features ORDER BY category_code ASC, sort_order ASC, id ASC'),
  ]);
  const cats = new Map(Object.entries(BASE_CATS).map(([k, v]) => [k, { name: v[0], desc: v[1], items: [] }]));
  for (const e of ef) {
    if (!cats.has(e.category_code)) {
      cats.set(e.category_code, { name: e.category_name, desc: 'Spesifikasi fitur pendukung operasional toko online.', items: [] });
    }
    cats.get(e.category_code).items.push(e);
  }
  const entries = [...cats.entries()];
  const cta = esc(link(s.nav_cta_link ?? 'https://wa.me/6281234567890'));

  const html = `${headTags(s, FITUR_CSS)}
${navbar(s, false)}

  <header class="page-hero">
    <div class="container">
      <span class="page-hero-tag">KATALOG SPESIFIKASI LENGKAP</span>
      <h1 class="page-hero-title">Fitur Paling Lengkap Untuk Membantu Bisnismu Berkembang</h1>
      <p class="page-hero-subtitle">
        Sistem toko online top up game dan voucher digital terotomasi penuh untuk UMKM dan Reseller. Dirancang dengan keandalan server tinggi, integrasi multi-supplier, dan payment gateway mandiri.
      </p>
      <div>
        <a href="/#harga" class="btn btn-primary" style="margin-right: 12px;">
          <i class="fa-solid fa-layer-group" aria-hidden="true"></i> Lihat Pilihan Paket
        </a>
        <a href="/" class="btn btn-outline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Kembali ke Beranda
        </a>
      </div>
    </div>
  </header>

  <div class="category-nav-bar">
    <div class="container">
      <div class="category-pills-row">
        ${entries.map(([code, d], i) => `
          <a href="#cat-${esc(code)}" class="cat-pill-link ${i === 0 ? 'active' : ''}">
            ${pad(i + 1)}. ${esc(d.name)}
          </a>`).join('')}
      </div>
    </div>
  </div>

  <main>
    ${entries.map(([code, d], i) => `
      <section class="feature-group-section" id="cat-${esc(code)}">
        <div class="container">
          <div class="feature-group-header">
            <div class="feature-group-code">KATEGORI ${pad(i + 1)}</div>
            <h2 class="feature-group-title">${esc(d.name)}</h2>
            <p class="feature-group-desc">${esc(d.desc)}</p>
          </div>

          <div class="features-card-grid">
            ${d.items.map((it) => `
              <article class="spec-card">
                <div class="spec-card-icon">
                  <i class="fa-solid fa-${esc(it.icon || 'circle-check')}" aria-hidden="true"></i>
                </div>
                <h3 class="spec-card-title">${esc(it.title)}</h3>
                <p class="spec-card-text">${esc(it.description)}</p>
              </article>`).join('')}
          </div>
        </div>
      </section>`).join('')}

    <section class="fitur-cta-section">
      <div class="container">
        <div class="fitur-cta-card">
          <h2 style="font-size: 2rem; font-weight: 900; color: #FFFFFF; margin-bottom: 14px;">
            Siap Membangun Website Toko Top Up Game Anda?
          </h2>
          <p style="color: var(--text-secondary); max-width: 620px; margin: 0 auto 28px; line-height: 1.6;">
            Pilih paket pembuatan website yang sesuai dengan kebutuhan Anda atau hubungi tim kami untuk konsultasi teknis dan integrasi supplier gratis.
          </p>
          <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
            <a href="/#harga" class="btn btn-primary btn-lg">
              <i class="fa-solid fa-tags" aria-hidden="true"></i> Pilih Paket Website
            </a>
            <a href="${cta}" target="_blank" class="btn btn-outline btn-lg">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Konsultasi via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-bottom">
      <p>${esc(s.copyright_text ?? s.footer_copyright ?? '2026 UMKM Digital. Hak Cipta Dilindungi.')}</p>
      <div class="footer-links">
        <a href="/">Beranda</a>
        <a href="/fitur">Katalog Fitur</a>
        <a href="/#harga">Paket Harga</a>
        <a href="/admin/login">Admin Panel</a>
      </div>
    </div>
  </footer>`;

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/assets/js/fitur.js" strategy="afterInteractive" />
    </>
  );
}
