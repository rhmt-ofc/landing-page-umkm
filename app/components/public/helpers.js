// Helper port dari PHP: htmlspecialchars, nl2br, path & link absolut.
export const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

export const nl2br = (s) => String(s ?? '').replace(/(\r\n|\n\r|\n|\r)/g, '<br />$1');

// 'assets/..' / 'uploads/..' -> '/assets/..'; URL penuh (http, //, data:, /) dibiarkan
export const asset = (p) => {
  const s = String(p ?? '');
  if (!s || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(s)) return s;
  return '/' + s;
};

// Link internal PHP -> route Next
export const link = (u) => {
  const s = String(u ?? '');
  if (/^index\.php(#.*)?$/.test(s)) return '/' + s.slice('index.php'.length);
  if (s === 'fitur.php') return '/fitur';
  if (s === 'admin/login.php') return '/admin/login';
  return s;
};

export const empty = (v) => v == null || v === '' || v === 0 || v === '0' || v === false;

export const FA_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';

export const themeVars = (s) => `:root {
      --primary-color: ${esc(s.primary_color ?? '#2563EB')};
      --accent-color: ${esc(s.accent_color ?? '#0284C7')};
      --bg-dark: ${esc(s.bg_dark ?? '#090D16')};
      --bg-card: ${esc(s.bg_card ?? '#121724')};
      --border-color: ${esc(s.border_color ?? '#222B3D')};
      --text-primary: ${esc(s.text_primary ?? '#F8FAFC')};
      --text-secondary: ${esc(s.text_secondary ?? '#94A3B8')};
    }`;

export const ANTI_FOUC = `(function() {
      try {
        var saved = localStorage.getItem('umkm_theme');
        if (saved === 'light' || (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches)) {
          document.documentElement.setAttribute('data-theme', 'light');
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
      } catch (e) {}
    })();`;

export const headTags = (s, extraCss = '') => `
<link rel="stylesheet" href="${FA_CSS}">
<link rel="stylesheet" href="/assets/css/style.css">
<style>
    ${themeVars(s)}${extraCss}
</style>
<script>${ANTI_FOUC}</script>`;

export const navbar = (s, home) => {
  const h = home ? '' : '/';
  const fit = home
    ? `<li><a href="/fitur" class="nav-link">Fitur Lengkap</a></li>`
    : `<li><a href="/fitur" class="nav-link" style="color: var(--primary-color); font-weight: 700;">Fitur Lengkap</a></li>`;
  return `
  <nav class="navbar" id="navbar">
    <div class="container nav-container">
      <a href="/" class="brand-logo" aria-label="Beranda UMKM Digital">
        <img src="${esc(asset(s.site_logo ?? 'assets/images/logo.svg'))}" alt="UMKM Digital Logo">
      </a>

      <ul class="nav-links" id="navLinks">
        <li><a href="${h}#keunggulan" class="nav-link">Keunggulan</a></li>
        <li><a href="${h}#layanan" class="nav-link">Layanan</a></li>
        <li><a href="${h}#portofolio" class="nav-link">Portofolio</a></li>
        ${fit}
        <li><a href="${h}#harga" class="nav-link">Paket Harga</a></li>
        <li><a href="${h}#cara-kerja" class="nav-link">Tahapan Kerja</a></li>
        <li><a href="${h}#faq" class="nav-link">FAQ</a></li>
      </ul>

      <div class="nav-actions">
        <button type="button" class="theme-toggle-btn" id="themeToggleBtn" aria-label="Ganti Mode Terang atau Gelap" title="Ganti Mode Terang / Gelap">
          <i class="fa-solid fa-moon" id="themeToggleIcon" aria-hidden="true"></i>
        </button>
        <a href="${esc(link(s.nav_cta_link ?? 'https://wa.me/6281234567890'))}" target="_blank" class="btn btn-primary btn-sm">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${esc(s.nav_cta_text ?? 'Hubungi Kami')}
        </a>
        <button class="menu-toggle" id="menuToggle" aria-label="Buka Menu Navigasi" aria-expanded="false">
          <i class="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </nav>`;
};
