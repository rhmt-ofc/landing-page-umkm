import Script from 'next/script';
import { q, getSettings } from '../../lib/db';
import { esc, nl2br, asset, link, empty, navbar, headTags } from '../components/public/helpers';
import { FITUR_CSS } from '../components/public/fitur-css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `Semua Testimoni & Ulasan Klien: ${s.site_title ?? 'UMKM Digital'}`,
    description:
      s.reviews_subtitle ??
      'Daftar lengkap ulasan dan testimoni pemilik toko digital, reseller top up game, dan klien UMKM Digital.',
    icons: { icon: asset(s.site_favicon ?? 'assets/images/logo.svg') },
  };
}

export default async function TestimoniPage() {
  const [s, reviews] = await Promise.all([
    getSettings(),
    q('SELECT * FROM reviews ORDER BY sort_order ASC, id DESC').catch(() => []),
  ]);

  const cta = esc(link(s.nav_cta_link ?? 'https://wa.me/6281234567890'));

  const html = `${headTags(s, FITUR_CSS)}
${navbar(s, false)}

  <header class="page-hero">
    <div class="container">
      <span class="page-hero-tag">${esc(s.reviews_tag ?? 'ULASAN & TESTIMONI KLIEN')}</span>
      <h1 class="page-hero-title">${esc(s.reviews_title ?? 'Dipercaya oleh Puluhan Pemilik Toko Digital & Reseller')}</h1>
      <p class="page-hero-subtitle">
        ${esc(
          s.reviews_subtitle ??
            'Pengalaman nyata dari para founder bisnis top up game, voucher digital, dan UMKM yang telah menggunakan layanan kami.'
        )}
      </p>
      <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <a href="/#ulasan" class="btn btn-outline">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Kembali ke Beranda
        </a>
        <a href="${cta}" target="_blank" class="btn btn-primary">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Konsultasi Sekarang
        </a>
      </div>
    </div>
  </header>

  <main>
    <section class="reviews-section" style="padding-top: 64px; padding-bottom: 84px;">
      <div class="container">
        <div class="reviews-grid" id="allReviewsGrid">
          ${reviews
            .map((rv) => {
              const stars = Math.min(5, Math.max(1, Number(rv.rating) || 5));
              const verified = Number(rv.is_verified ?? 1) === 1;
              const catRaw = rv.category || 'Website';
              const catLower = catRaw.toLowerCase();
              const initials = String(rv.client_name || 'K')
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => (w[0] || '').toUpperCase())
                .join('');
              const starIcons = Array.from({ length: 5 })
                .map((_, idx) => `<i class="fa-${idx < stars ? 'solid' : 'regular'} fa-star"></i>`)
                .join('');
              const avatarHtml = !empty(rv.avatar_image)
                ? `<img src="${esc(asset(rv.avatar_image))}" alt="${esc(rv.client_name)}" class="review-avatar-img">`
                : `<div class="review-avatar-initial" aria-hidden="true">${esc(initials)}</div>`;

              return `
              <article class="review-card" data-review-category="${esc(catLower)}">
                <div class="review-card-top">
                  <div class="review-card-stars" aria-label="${stars} Bintang">
                    ${starIcons}
                  </div>
                  <span class="review-cat-badge">${esc(catRaw)}</span>
                </div>

                <blockquote class="review-card-comment">
                  &ldquo;${nl2br(esc(rv.comment))}&rdquo;
                </blockquote>

                <div class="review-card-footer">
                  <div class="review-author-wrap">
                    ${avatarHtml}
                    <div class="review-author-info">
                      <h4 class="review-author-name">${esc(rv.client_name)}</h4>
                      <span class="review-author-store">${esc(rv.store_name || 'Klien UMKM Digital')}</span>
                    </div>
                  </div>
                  ${
                    verified
                      ? `
                  <span class="review-verified-badge" title="Klien Terverifikasi">
                    <i class="fa-solid fa-circle-check"></i> Terverifikasi
                  </span>`
                      : ''
                  }
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </div>
    </section>

    <section class="fitur-cta-section">
      <div class="container">
        <div class="fitur-cta-card">
          <h2 style="font-size: 2rem; font-weight: 900; color: #FFFFFF; margin-bottom: 14px;">
            ${esc(s.cta_title ?? 'Siap Memulai Website Bisnis Anda?')}
          </h2>
          <p style="color: var(--text-secondary); max-width: 620px; margin: 0 auto 28px; line-height: 1.6;">
            ${esc(
              s.cta_subtitle ??
                'Bergabunglah dengan puluhan pemilik toko yang sudah berjualan otomatis setiap hari. Konsultasi gratis, tanpa komitmen.'
            )}
          </p>
          <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
            <a href="/#harga" class="btn btn-primary btn-lg">
              <i class="fa-solid fa-tags" aria-hidden="true"></i> Lihat Paket Harga
            </a>
            <a href="${cta}" target="_blank" class="btn btn-outline btn-lg">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Hubungi Kami via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-bottom">
      <p>${esc(s.footer_copyright ?? s.copyright_text ?? '2026 UMKM Digital. Hak Cipta Dilindungi.')}</p>
      <div class="footer-links" style="display: flex; gap: 18px; flex-wrap: wrap;">
        <a href="/">Beranda</a>
        <a href="/fitur">Katalog Fitur</a>
        <a href="/testimoni">Semua Testimoni</a>
        <a href="/#harga">Paket Harga</a>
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
