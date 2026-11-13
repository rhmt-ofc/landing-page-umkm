import Script from 'next/script';
import { q, one, getSettings } from '../lib/db';
import { esc, nl2br, asset, link, empty, navbar, headTags } from './components/public/helpers';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: s.site_title ?? 'UMKM Digital: Solusi Pembuatan Website Top Up Game',
    description: s.site_tagline ?? '',
    icons: { icon: asset(s.site_favicon ?? 'assets/images/logo.svg') },
  };
}

const all = (t) => q(`SELECT * FROM ${t} ORDER BY sort_order ASC, id ASC`);

export default async function Page() {
  const [s, hero0, slides0, partners, whyUs, services, portfolio, showcase, tabs, highlights, plans, steps, faqs, cards, reviews] =
    await Promise.all([
      getSettings(),
      one('SELECT * FROM hero_section WHERE id = 1'),
      all('hero_slides'), all('partners'), all('why_us'), all('services'), all('portfolio'),
      one('SELECT * FROM showcase WHERE id = 1'),
      all('showcase_tabs'), all('feature_highlights'), all('pricing_plans'), all('workflow_steps'), all('faqs'),
      q('SELECT * FROM service_cards ORDER BY service_id ASC, sort_order ASC, id ASC'),
      q('SELECT * FROM reviews ORDER BY sort_order ASC, id DESC').catch(() => []),
    ]);
  const hero = hero0 || {};
  const reviewsEnabled = (s.reviews_enabled ?? '1') === '1';
  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + Math.min(5, Math.max(1, Number(r.rating) || 5)), 0) / reviews.length).toFixed(1)
    : '5.0';

  let slides = slides0;
  if (!slides.length) {
    slides = [{
      desktop_image: hero.hero_image ?? 'assets/images/hero-slide-1-desktop.svg',
      mobile_image: 'assets/images/hero-slide-1-mobile.svg',
      url_label: 'toko-anda.com',
      caption: 'Preview Toko Digital',
    }];
  }

  const cardsBySvc = {};
  for (const c of cards) (cardsBySvc[c.service_id] ||= []).push(c);

  const t1 = s.features_tab_1 ?? 'Website';
  const t2 = s.features_tab_2 ?? 'Poster Design';
  const t3 = s.features_tab_3 ?? 'Character';
  const featCats = [t1, t2, t3];
  const byCat = Object.create(null);
  for (const k of featCats) byCat[k] = [];
  for (const fh of highlights) {
    const cat = !empty(fh.category) ? fh.category : t1;
    if (!(cat in byCat)) byCat[t1].push(fh);
    else if (byCat[cat].length < 8) byCat[cat].push(fh);
  }

  const showcaseEnabled = (s.showcase_enabled ?? '1') === '1';
  const pricingCols = (s.pricing_columns ?? '4') === '3' ? 'cols-3' : 'cols-4';
  const wa = 'https://wa.me/6281234567890';
  const act = (i) => (i === 0 ? 'active' : '');

  const partnerItems = [];
  for (let loop = 0; loop < 4; loop++) {
    for (const p of partners) {
      const mode = p.display_mode ?? 'logo_text';
      const img = `<img src="${esc(asset(p.logo_image))}" alt="${esc(p.name)}" class="partner-logo-img">`;
      const txt = `<span class="partner-brand-text">${esc(p.name)}</span>`;
      let inner;
      if (mode === 'logo_only' && !empty(p.logo_image)) inner = img;
      else if (mode === 'text_only' || empty(p.logo_image)) inner = txt;
      else inner = img + '\n                ' + txt;
      partnerItems.push(`
            <div class="partner-item" ${loop > 0 ? 'aria-hidden="true"' : ''}>
              ${inner}
            </div>`);
    }
  }

  const html = `${headTags(s)}
${navbar(s, true)}

  <header class="hero-section" id="hero">
    <div class="container hero-grid">
      <div class="hero-content">
        <div class="hero-tag">
          ${esc(hero.badge_text ?? 'LAYANAN PEMBUATAN WEBSITE RESELLER')}
        </div>

        <h1 class="hero-title">
          ${esc(hero.title ?? "Your Business, Our Expertise. Let's Grow Together.")}
        </h1>

        <p class="hero-subtitle">
          ${nl2br(esc(hero.subtitle ?? ''))}
        </p>

        <div class="hero-btns">
          <a href="${esc(link(hero.btn_primary_link ?? wa))}" target="_blank" class="btn btn-primary">
            <i class="fa-solid fa-comments" aria-hidden="true"></i> ${esc(hero.btn_primary_text ?? 'Konsultasi Sekarang')}
          </a>
          <a href="${esc(link(hero.btn_secondary_link ?? '#portofolio'))}" class="btn btn-outline">
            <i class="fa-solid fa-layer-group" aria-hidden="true"></i> ${esc(hero.btn_secondary_text ?? 'Lihat Portofolio')}
          </a>
        </div>
      </div>

      <div class="hero-mockup-wrapper">
        <div class="hero-device-stage">
          <div class="hero-floating-badge badge-pos-1">
            <i class="fa-solid fa-palette"></i> 20+ tema tersedia
          </div>
          <div class="hero-floating-badge badge-pos-2">
            <i class="fa-solid fa-globe"></i> Custom domain
          </div>
          <div class="hero-floating-badge badge-pos-3">
            <i class="fa-solid fa-bolt"></i> Transaksi otomatis
          </div>
          <div class="hero-floating-badge badge-pos-4">
            <i class="fa-solid fa-wallet"></i> Tanpa deposit
          </div>
          <div class="hero-floating-badge badge-pos-5">
            <i class="fa-solid fa-clock"></i> 2 menit setup
          </div>

          <div class="hero-browser-mockup">
            <div class="hero-browser-topbar">
              <div class="browser-dots-group">
                <span class="browser-dot red"></span>
                <span class="browser-dot yellow"></span>
                <span class="browser-dot green"></span>
              </div>
            </div>
            <div class="hero-browser-viewport">
              ${slides.map((sl, i) => `
                <img
                  src="${esc(asset(sl.desktop_image))}"
                  alt="${esc(sl.caption ?? 'Preview Website Desktop')}"
                  class="hero-slide-img hero-desktop-slide ${act(i)}"
                  data-url="${esc(sl.url_label ?? 'toko-anda.com')}"
                  width="800" height="500"
                  ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`).join('')}
            </div>
          </div>

          <div class="hero-phone-mockup">
            <div class="hero-phone-notch"><span></span></div>
            <div class="hero-phone-viewport">
              ${slides.map((sl, i) => `
                <img
                  src="${esc(asset(!empty(sl.mobile_image) ? sl.mobile_image : sl.desktop_image))}"
                  alt="${esc(sl.caption ?? 'Preview Website Mobile')}"
                  class="hero-slide-img hero-mobile-slide ${act(i)}"
                  width="260" height="490"
                  ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`).join('')}
            </div>
          </div>
        </div>

        ${slides.length > 1 ? `
          <div class="hero-slider-controls" aria-label="Navigasi Slide Hero">
            ${slides.map((sl, i) => `
              <button
                type="button"
                class="hero-slide-dot ${act(i)}"
                data-slide-idx="${i}"
                aria-label="Slide ${i + 1}"></button>`).join('')}
          </div>` : ''}
      </div>
    </div>
  </header>

  <section class="partners-section">
    <div class="container" style="max-width: 100%;">
      <div class="partners-title">${esc(s.partners_title ?? 'TERINTEGRASI DENGAN SUPPLIER TERNAMA')}</div>
      <div class="partners-marquee-container">
        <div class="partners-marquee-track">
          ${partnerItems.join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="why-section" id="keunggulan">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Kenapa Harus Di Kami ?</h2>
        <p class="section-subtitle">Kami memberikan solusi pembuatan website digital terpadu dengan standar kualitas tinggi dan otomatisasi 24 jam.</p>
      </div>

      <div class="why-grid">
        ${whyUs.map((it) => `
          <div class="why-card">
            <div class="card-icon-box">
              <i class="fa-solid fa-${esc(it.icon)}" aria-hidden="true"></i>
            </div>
            <h3>${esc(it.title)}</h3>
            <p>${esc(it.description)}</p>
          </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="services-section" id="layanan">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Apa Saja yang kami kerjakan</h2>
        <p class="section-subtitle">Dukungan komprehensif mulai dari rancangan kode website, visual branding toko, hingga aset kreatif tematik.</p>
      </div>

      <div class="service-tabs-wrapper">
        ${services.map((sv, i) => `
          <button type="button" class="service-tab-btn ${act(i)}" data-service-id="${sv.id}">
            <span class="service-tab-title">${esc(sv.title)}</span>
          </button>`).join('')}
      </div>

      ${services.map((sv, i) => `
        <div class="service-tab-content ${act(i)}" id="service-panel-${sv.id}">
          <div class="service-cards-grid">
            ${(cardsBySvc[sv.id] || []).map((c) => `
                <div class="service-feature-card">
                  <h4>${esc(c.title)}</h4>
                  <p>${esc(c.description)}</p>
                </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>
  </section>

  <section class="portfolio-section" id="portofolio">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Portofolio Klien &amp; Hasil Karya Kami</h2>
        <p class="section-subtitle">Beberapa tampilan website toko online, poster promosi, dan aset maskot yang telah kami kerjakan.</p>
      </div>

      <div class="filter-tabs">
        <button type="button" class="filter-btn portfolio-filter-btn active" data-filter="website">Website</button>
        <button type="button" class="filter-btn portfolio-filter-btn" data-filter="poster design">Poster Design</button>
        <button type="button" class="filter-btn portfolio-filter-btn" data-filter="character">Character</button>
      </div>

      <div class="portfolio-slider-shell">
        <button type="button" class="portfolio-nav-arrow" id="portPrevBtn" aria-label="Portofolio Sebelumnya">
          <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
        </button>

        <div class="portfolio-grid" id="portfolioGrid">
          ${portfolio.map((p) => {
            const actionType = p.action_type ?? 'modal';
            const arrow = `Preview Website <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.78rem;" aria-hidden="true"></i>`;
            return `
            <div
              class="portfolio-card"
              data-category="${esc(String(p.category ?? '').toLowerCase())}">
              <div class="portfolio-card-header">
                <div class="portfolio-card-title-row">
                  ${!empty(p.logo_image)
                    ? `<img src="${esc(asset(p.logo_image))}" alt="${esc(p.title)} Logo" class="portfolio-client-logo">`
                    : `<div class="portfolio-client-logo-icon">
                      <i class="fa-solid fa-globe"></i>
                    </div>`}
                  <h3>${esc(p.title)}</h3>
                </div>
              </div>

              <div class="portfolio-thumb">
                <img src="${esc(asset(p.image))}" alt="${esc(p.title)}" width="600" height="375" loading="lazy">
              </div>

              <div class="portfolio-footer">
                ${actionType === 'link' && !empty(p.demo_url) && p.demo_url !== '#'
                  ? `<a href="${esc(p.demo_url)}" target="_blank" class="portfolio-preview-btn">
                    ${arrow}
                  </a>`
                  : `<button
                    type="button"
                    class="portfolio-preview-btn open-portfolio-modal"
                    data-title="${esc(p.title)}"
                    data-category="${esc(p.category)}"
                    data-desc="${esc(p.description)}"
                    data-tags="${esc(p.tags)}"
                    data-image="${esc(asset(p.image))}"
                    data-url="${esc(p.demo_url)}">
                    ${arrow}
                  </button>`}
              </div>
            </div>`;
          }).join('')}
        </div>

        <button type="button" class="portfolio-nav-arrow" id="portNextBtn" aria-label="Portofolio Berikutnya">
          <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>

      <div class="carousel-dots" id="portfolioDots"></div>
    </div>
  </section>

  ${showcaseEnabled && tabs.length ? `
  <section class="showcase-section" id="showcase">
    <div class="container">
      <div class="section-header" style="margin-bottom: 28px;">
        <h2 class="section-title">${esc(s.showcase_title ?? 'Nikmati berbagai macam fitur yang telah kami sediakan disini')}</h2>
        <p class="section-subtitle">${esc(s.showcase_subtitle ?? 'Layanan yang kami tawarkan memiliki banyak fitur yang bisa Anda dapatkan, berikut fiturnya:')}</p>
      </div>

      <div class="showcase-tab-nav">
        <div class="showcase-tab-pill-group">
          ${tabs.map((t, i) => `
            <button
              type="button"
              class="showcase-tab-btn ${act(i)}"
              data-showcase-tab="${t.id}"
              data-url="${esc(t.address_url)}"
              data-caption="${esc(t.caption)}">
              ${esc(t.tab_label)}
            </button>`).join('')}
        </div>
      </div>

      <div class="showcase-browser-frame">
        <div class="showcase-browser-top">
          <div class="browser-dots-group">
            <span class="browser-dot red"></span>
            <span class="browser-dot yellow"></span>
            <span class="browser-dot green"></span>
          </div>
        </div>

        ${tabs.map((t, i) => `
          <div class="showcase-tab-panel ${act(i)}" id="showcase-panel-${t.id}">
            <img src="${esc(asset(t.image))}" alt="${esc(t.tab_label)}" width="960" height="520" loading="lazy">
          </div>`).join('')}
      </div>

      <div class="showcase-caption-bar" id="showcaseCaptionBar">
        ${esc(tabs[0]?.caption ?? '')}
      </div>
    </div>
  </section>` : ''}

  <section class="features-grid-section" id="fitur">
    <div class="container">
      <div class="section-header" style="margin-bottom: 28px;">
        <h2 class="section-title">Apa yang Anda Dapatkan</h2>
        <p class="section-subtitle">Setiap paket website yang kami buat sudah dilengkapi kapabilitas teknis siap pakai tanpa biaya tambahan.</p>
      </div>

      <div class="filter-tabs">
        ${featCats.map((c, i) => `
          <button
            type="button"
            class="filter-btn features-cat-btn ${act(i)}"
            data-feat-cat="${esc(c)}"
            data-is-first="${i === 0 ? '1' : '0'}">
            ${esc(c)}
          </button>`).join('')}
      </div>

      ${featCats.map((c, i) => `
        <div class="feature-grid-8 feat-cat-panel" id="feat-cat-panel-${i}" data-feat-panel="${esc(c)}" style="${i === 0 ? '' : 'display: none;'}">
          ${byCat[c].length
            ? byCat[c].map((fh) => `
              <div class="feature-box">
                <div class="feature-box-icon">
                  <i class="fa-solid fa-${esc(fh.icon)}" aria-hidden="true"></i>
                </div>
                <h4>${esc(fh.title)}</h4>
                <p>${esc(fh.description)}</p>
              </div>`).join('')
            : `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary); background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
              Belum ada fitur ditambahkan untuk kategori ${esc(c)}.
            </div>`}
        </div>`).join('')}

      <div id="featuresSeeMoreBtnWrap" style="text-align: center; margin-top: 40px;">
        <a href="/fitur" class="btn btn-primary btn-lg" style="padding: 14px 36px; font-weight: 800;">
          Lihat Semua Fitur <i class="fa-solid fa-arrow-right" aria-hidden="true" style="margin-left: 8px;"></i>
        </a>
      </div>
    </div>
  </section>

  <section class="pricing-section" id="harga">
    <div class="container">
      <div class="section-header" style="margin-bottom: 28px;">
        <span class="section-tag">PILIHAN PAKET WEBSITE</span>
        <h2 class="section-title">PILIH PAKET YANG COCOK BUAT KAMU</h2>
        <p class="section-subtitle">Investasi sekali di awal dengan lisensi sistem mandiri tanpa potongan komisi dari setiap transaksi.</p>
      </div>

      <div class="filter-tabs">
        <button type="button" class="filter-btn pricing-filter-btn active" data-category="website">Website</button>
        <button type="button" class="filter-btn pricing-filter-btn" data-category="resseler">Resseler</button>
        <button type="button" class="filter-btn pricing-filter-btn" data-category="ads-on">Ads On</button>
      </div>

      <div class="pricing-grid ${pricingCols}">
        ${plans.map((pl) => `
          <div class="pricing-card ${!empty(pl.is_popular) ? 'popular' : ''}" data-category="${esc(pl.category)}">
            ${!empty(pl.badge_text) ? `
              <span class="pricing-top-badge ${!empty(pl.is_popular) ? 'badge-blue' : (pl.name === 'VIP EXPERT' ? 'badge-cyan' : 'badge-gray')}">
                ${esc(pl.badge_text)}
              </span>` : ''}

            <div class="pricing-name">${esc(pl.name)}</div>
            <div class="pricing-subtitle">${esc(pl.tier_subtitle)}</div>

            <div class="pricing-price-box">
              ${!empty(pl.old_price) ? `
                <div class="old-price">${esc(pl.old_price)}</div>` : ''}
              <div class="main-price">${esc(pl.price)}</div>
              <div class="price-period">${esc(pl.period)}</div>
            </div>

            <ul class="pricing-features-list">
              ${String(pl.features_list ?? '').replace(/\r/g, '').split('\n').filter((pt) => pt.trim()).map((pt) => `
                <li><i class="fa-solid fa-check" aria-hidden="true"></i> <span>${esc(pt.trim())}</span></li>`).join('')}
            </ul>

            <div class="pricing-btn-box">
              <a href="${esc(link(pl.btn_link))}" target="_blank" class="btn ${!empty(pl.is_popular) ? 'btn-primary' : 'btn-outline'}">
                ${esc(pl.btn_text || 'Pilih Paket')}
              </a>
            </div>
          </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="workflow-section" id="cara-kerja">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">CARA KERJA</span>
        <h2 class="section-title">${esc(s.workflow_title ?? 'Dari ngobrol sampai toko tayang, empat langkah')}</h2>
        <p class="section-subtitle">${esc(s.workflow_subtitle ?? 'Kamu tidak perlu paham teknis - bagian rumitnya kami yang kerjakan.')}</p>
      </div>

      <div class="workflow-timeline">
        ${steps.map((st, i) => `
          <div class="workflow-step-item">
            <div class="workflow-circle-num">${esc(String(st.step_number ?? '').replace(/^0+/, '') || (i + 1))}</div>
            <h3>${esc(st.title)}</h3>
            <p>${esc(st.description)}</p>
          </div>`).join('')}
      </div>
    </div>
  </section>

  ${reviewsEnabled ? `
  <section class="reviews-section" id="ulasan">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">${esc(s.reviews_tag ?? 'ULASAN & TESTIMONI KLIEN')}</span>
        <h2 class="section-title">${esc(s.reviews_title ?? 'Dipercaya oleh Puluhan Pemilik Toko Digital & Reseller')}</h2>
        <p class="section-subtitle">${esc(s.reviews_subtitle ?? 'Pengalaman nyata dari para founder bisnis top up game, voucher digital, dan UMKM yang telah menggunakan layanan kami.')}</p>
      </div>

      <div class="reviews-summary-bar">
        <div class="reviews-score-box">
          <div class="reviews-score-number">${avgRating}</div>
          <div class="reviews-score-meta">
            <div class="reviews-stars-row" aria-label="Rating Rata-rata ${avgRating} dari 5">
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
            </div>
            <span class="reviews-count-text">Berdasarkan <strong>${reviews.length} Ulasan Klien Terverifikasi</strong></span>
          </div>
        </div>

        <div class="reviews-controls-box">
          <div class="filter-tabs reviews-filter-tabs" style="margin-bottom: 0;">
            <button type="button" class="filter-btn review-filter-btn active" data-review-cat="all">Semua</button>
            <button type="button" class="filter-btn review-filter-btn" data-review-cat="website">Website</button>
            <button type="button" class="filter-btn review-filter-btn" data-review-cat="poster design">Poster Design</button>
            <button type="button" class="filter-btn review-filter-btn" data-review-cat="character">Character</button>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="openReviewModalBtn">
            <i class="fa-solid fa-pen-to-square"></i> Tulis Ulasan
          </button>
        </div>
      </div>

      <div class="reviews-grid" id="reviewsGrid">
        ${reviews.map((rv) => {
          const stars = Math.min(5, Math.max(1, Number(rv.rating) || 5));
          const verified = Number(rv.is_verified ?? 1) === 1;
          const catRaw = rv.category || 'Website';
          const catLower = catRaw.toLowerCase();
          const initials = String(rv.client_name || 'K')
            .trim()
            .split(/\\s+/)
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
              ${verified ? `
              <span class="review-verified-badge" title="Klien Terverifikasi">
                <i class="fa-solid fa-circle-check"></i> Terverifikasi
              </span>` : ''}
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>
  </section>` : ''}

  <section class="faq-section" id="faq">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Pertanyaan yang sering ditanyakan</h2>
        <p class="section-subtitle">Informasi penting mengenai operasional toko, kepemilikan kode, dan dukungan teknis.</p>
      </div>

      <div class="faq-container">
        ${faqs.map((f) => `
          <div class="faq-item">
            <button type="button" class="faq-question" aria-expanded="false">
              <span>${esc(f.question)}</span>
              <i class="fa-solid fa-chevron-down faq-arrow" aria-hidden="true"></i>
            </button>
            <div class="faq-answer">
              <p>${nl2br(esc(f.answer))}</p>
            </div>
          </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="cta-banner-section">
    <div class="container">
      <div class="cta-banner-box">
        <div class="cta-banner-content">
          <h2>${esc(s.cta_title ?? 'Siap Memulai Website Bisnis Anda?')}</h2>
          <p>${esc(s.cta_subtitle ?? 'Bergabunglah dengan 23+ pemilik toko yang sudah berjualan otomatis setiap hari. Konsultasi gratis, tanpa komitmen.')}</p>
        </div>
        <div class="cta-banner-actions" style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
          <a href="${esc(link(s.cta_btn_primary_link ?? s.hero_btn_wa_link ?? wa))}" target="_blank" class="btn btn-primary btn-lg">
            <i class="fa-brands fa-whatsapp"></i> ${esc(s.cta_btn_primary_text ?? 'Hubungi Kami Sekarang')}
          </a>
          ${!empty(s.cta_btn_secondary_text) ? `
            <a href="${esc(link(s.cta_btn_secondary_link ?? 'fitur.php'))}" class="btn btn-secondary btn-lg">
              ${esc(s.cta_btn_secondary_text)}
            </a>` : ''}
        </div>
      </div>
    </div>
  </section>

  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="brand-logo" style="margin-bottom: 14px;">
            <img src="${esc(asset(s.site_logo ?? 'assets/images/logo.svg'))}" alt="Logo">
            ${(s.footer_show_brand_title ?? '1') !== '0' && !empty(s.footer_brand_title ?? 'UMKM Digital')
              ? `<span class="brand-name" style="font-size: 1.15rem; font-weight: 800; color: #FFFFFF;">${esc(s.footer_brand_title ?? 'UMKM Digital')}</span>`
              : ''}
          </div>
          <p>${esc(s.footer_bio ?? s.footer_text ?? 'Penyedia solusi pembuatan website digital, topup game otomatis, desain poster, dan maskot visual dengan standar teknologi modern.')}</p>
          <div class="footer-socials">
            <a href="${esc(link(s.footer_wa_link ?? s.hero_btn_wa_link ?? wa))}" target="_blank" class="social-icon-btn" aria-label="WhatsApp">
              <i class="fa-brands fa-whatsapp"></i>
            </a>
            <a href="${esc(link(s.footer_instagram_link ?? s.instagram_url ?? 'https://instagram.com'))}" target="_blank" class="social-icon-btn" aria-label="Instagram">
              <i class="fa-brands fa-instagram"></i>
            </a>
            <a href="${esc(link(s.footer_telegram_link ?? s.contact_telegram ?? 'https://t.me'))}" target="_blank" class="social-icon-btn" aria-label="Telegram">
              <i class="fa-brands fa-telegram"></i>
            </a>
          </div>
        </div>

        <div class="footer-col">
          <h4>${esc(s.footer_col2_title ?? 'Navigasi')}</h4>
          <ul class="footer-links">
            <li><a href="#hero">Beranda</a></li>
            <li><a href="#keunggulan">Kenapa Di Kami</a></li>
            <li><a href="#layanan">Layanan</a></li>
            <li><a href="#portofolio">Portofolio</a></li>
            <li><a href="#harga">Paket Harga</a></li>
            <li><a href="#ulasan">Ulasan Klien</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>${esc(s.footer_col3_title ?? 'Fitur Unggulan')}</h4>
          <ul class="footer-links">
            <li><a href="/fitur">Katalog Fitur Lengkap</a></li>
            <li><a href="#cara-kerja">Alur Transaksi</a></li>
            <li><a href="#faq">Pertanyaan (FAQ)</a></li>
            <li><a href="#harga">Lisensi Selamanya</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>${esc(s.footer_col4_title ?? 'Kontak & Bantuan')}</h4>
          <p style="color: var(--text-secondary); font-size: 0.88rem; line-height: 1.6; margin-bottom: 14px;">
            ${esc(s.footer_col4_desc ?? 'Hubungi tim support teknis kami untuk tanya jawab atau demo platform live:')}
          </p>
          <a href="${esc(link(s.footer_col4_btn_link ?? s.hero_btn_wa_link ?? wa))}" target="_blank" class="btn btn-outline" style="font-size: 0.84rem; padding: 8px 16px;">
            <i class="fa-brands fa-whatsapp" style="color: #22C55E;"></i> ${esc(s.footer_col4_btn_text ?? 'WhatsApp Support')}
          </a>
        </div>
      </div>

      <div class="footer-bottom">
        <p>${esc(s.footer_copyright ?? s.copyright_text ?? '2026 UMKM Digital. Hak Cipta Dilindungi.')}</p>
        <div class="footer-bottom-links" style="display: flex; gap: 18px;">
          <a href="#hero" class="admin-link">Kembali ke Atas &uarr;</a>
        </div>
      </div>
    </div>
  </footer>

  <div class="portfolio-modal-overlay" id="portfolioModalOverlay" role="dialog" aria-modal="true" aria-labelledby="portModalTitle">
    <div class="portfolio-modal">
      <button type="button" class="portfolio-modal-close" id="portModalClose" aria-label="Tutup Preview">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <div class="portfolio-modal-media">
        <img id="portModalImg" src="" alt="Preview Portofolio">
      </div>
      <div class="portfolio-modal-body">
        <h3 class="portfolio-modal-title" id="portModalTitle"></h3>
        <p class="portfolio-modal-desc" id="portModalDesc"></p>
        <div class="portfolio-modal-tags" id="portModalTags"></div>
        <div class="portfolio-modal-actions">
          <a href="#" id="portModalLink" target="_blank" class="btn btn-primary">
            Kunjungi Website <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
          <button type="button" class="btn btn-outline" id="portModalCancel">Tutup</button>
        </div>
      </div>
    </div>
  </div>

  <div class="portfolio-modal-overlay" id="reviewModalOverlay" role="dialog" aria-modal="true" aria-labelledby="reviewModalTitle">
    <div class="portfolio-modal review-submit-modal">
      <button type="button" class="portfolio-modal-close" id="reviewModalClose" aria-label="Tutup Form Ulasan">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <div class="portfolio-modal-body">
        <span class="section-tag" style="margin-bottom: 8px; display: inline-block;">FORM TESTIMONI KLIEN</span>
        <h3 class="portfolio-modal-title" id="reviewModalTitle" style="font-size: 1.4rem; margin-bottom: 6px;">Bagikan Pengalaman Anda</h3>
        <p class="portfolio-modal-desc" style="margin-bottom: 20px;">Ulasan Anda membantu calon pemilik toko digital lainnya mengenal kualitas layanan kami.</p>

        <form id="publicReviewForm" class="review-public-form">
          <div class="review-form-grid">
            <div class="review-field">
              <label for="rvClientName">Nama Anda *</label>
              <input type="text" id="rvClientName" name="client_name" required placeholder="Contoh: Budi Santoso" />
            </div>
            <div class="review-field">
              <label for="rvStoreName">Nama Toko / Usaha *</label>
              <input type="text" id="rvStoreName" name="store_name" required placeholder="Contoh: Owner BudiGames Store" />
            </div>
          </div>

          <div class="review-form-grid">
            <div class="review-field">
              <label for="rvCategory">Kategori Layanan</label>
              <select id="rvCategory" name="category">
                <option value="Website">Website Top Up / Toko Digital</option>
                <option value="Poster Design">Poster Design &amp; Branding</option>
                <option value="Character">Character &amp; Maskot 3D</option>
              </select>
            </div>
            <div class="review-field">
              <label>Rating Kepuasan</label>
              <input type="hidden" id="rvRatingInput" name="rating" value="5" />
              <div class="review-star-picker" id="reviewStarPicker">
                <button type="button" class="star-pick-btn active" data-star="1" aria-label="1 Bintang"><i class="fa-solid fa-star"></i></button>
                <button type="button" class="star-pick-btn active" data-star="2" aria-label="2 Bintang"><i class="fa-solid fa-star"></i></button>
                <button type="button" class="star-pick-btn active" data-star="3" aria-label="3 Bintang"><i class="fa-solid fa-star"></i></button>
                <button type="button" class="star-pick-btn active" data-star="4" aria-label="4 Bintang"><i class="fa-solid fa-star"></i></button>
                <button type="button" class="star-pick-btn active" data-star="5" aria-label="5 Bintang"><i class="fa-solid fa-star"></i></button>
                <span class="star-pick-label" id="starPickLabel">5/5 Sangat Puas</span>
              </div>
            </div>
          </div>

          <div class="review-field" style="margin-top: 14px;">
            <label for="rvComment">Ceritakan Pengalaman Anda *</label>
            <textarea id="rvComment" name="comment" rows="4" required placeholder="Tuliskan kesan Anda mengenai kecepatan website, pelayanan, atau hasil desain..."></textarea>
          </div>

          <div id="reviewFormFeedback" class="review-form-feedback" style="display: none;"></div>

          <div class="portfolio-modal-actions" style="margin-top: 18px; justify-content: flex-end;">
            <button type="button" class="btn btn-outline" id="reviewModalCancel">Batal</button>
            <button type="submit" class="btn btn-primary" id="reviewSubmitBtn">
              <i class="fa-solid fa-paper-plane"></i> Kirim Ulasan
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>`;

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/assets/js/home.js" strategy="afterInteractive" />
    </>
  );
}
