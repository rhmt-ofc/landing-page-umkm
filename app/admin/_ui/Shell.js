import { getAdmin } from '../../../lib/auth';
import { getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';

const MENU = [
  ['Utama', [['', 'gauge', 'Dashboard'], ['settings', 'palette', 'Warna & Identitas']]],
  ['Konten Landing Page', [['hero', 'star', 'Hero & Banner'], ['partners', 'handshake', 'Supplier & Partner'], ['why_us', 'thumbs-up', 'Kenapa Harus Di Kami'], ['services', 'laptop-code', 'Layanan Kami'], ['portfolio', 'layer-group', 'Portofolio'], ['showcase', 'display', 'Showcase Mockup'], ['features', 'bolt', 'Apa yang Didapatkan'], ['pricing', 'tags', 'Paket Harga'], ['workflow', 'diagram-project', 'Alur Kerja (Cara Kerja)'], ['reviews', 'comments', 'Ulasan Pelanggan'], ['faq', 'circle-question', 'Pertanyaan (FAQ)'], ['footer', 'shoe-prints', 'Banner CTA & Footer'], ['feature_directory', 'list-check', 'Direktori Fitur Lengkap']]],
];

export default async function Shell({ active = '', title, sub, actions, sp = {}, children }) {
  const [admin, s] = await Promise.all([getAdmin(), getSettings()]);
  const logo = img(s.site_logo || 'assets/images/logo.svg');
  const name = admin?.name || 'Administrator';
  const flash = sp.m ? { type: ['success', 'danger', 'info'].includes(sp.f) ? sp.f : 'info', message: sp.m } : null;
  const link = (k) => '/admin' + (k ? '/' + k : '');
  return (
    <>
      <div className="admin-mobile-bar">
        <button type="button" className="admin-mobile-toggle" id="adminSidebarToggle" aria-label="Buka Menu Admin"><i className="fa-solid fa-bars"></i></button>
        <img src={logo} alt="Logo" style={{ height: 28, width: 'auto' }} />
        <a href="/admin/logout" className="admin-mobile-logout" title="Logout" data-confirm="Keluar dari admin?"><i className="fa-solid fa-right-from-bracket"></i></a>
      </div>
      <div className="admin-backdrop" id="adminBackdrop"></div>
      <aside className="admin-sidebar" id="adminSidebar">
        <div className="sidebar-header">
          <img src={logo} alt="Logo" />
          <button type="button" className="admin-sidebar-close" id="adminSidebarClose" aria-label="Tutup Menu"><i className="fa-solid fa-xmark"></i></button>
        </div>
        <ul className="sidebar-menu">
          {MENU.map(([cat, items]) => [
            <li className="menu-category" key={cat}>{cat}</li>,
            ...items.map(([k, ic, lb]) => (
              <li key={k || 'idx'} className={'menu-item ' + (active === k ? 'active' : '')}>
                <a href={link(k)}><i className={`fa-solid fa-${ic} icon`}></i> {lb}</a>
              </li>
            )),
          ])}
          <li className="menu-category">Pratinjau & Akun</li>
          <li className={'menu-item ' + (active === 'profile' ? 'active' : '')}><a href="/admin/profile"><i className="fa-solid fa-user-gear icon"></i> Akun Admin</a></li>
          <li className="menu-item"><a href="/" target="_blank"><i className="fa-solid fa-arrow-up-right-from-square icon"></i> Lihat Website Asli</a></li>
          <li className="menu-item">
            <a href="/admin/logout" data-confirm="Apakah Anda yakin ingin keluar?"><i className="fa-solid fa-right-from-bracket icon" style={{ color: '#F87171' }}></i> Logout</a>
          </li>
        </ul>
        <div className="sidebar-footer">
          <a href="/admin/profile" className="admin-profile" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 12, width: '100%' }} title="Klik untuk Ubah Akun Admin">
            <div className="admin-avatar">{name.charAt(0).toUpperCase()}</div>
            <div style={{ flexGrow: 1 }}>
              <div className="admin-name">{name}</div>
              <div className="admin-role">Super Admin &middot; Edit Akun</div>
            </div>
            <i className="fa-solid fa-chevron-right" style={{ fontSize: '0.75rem', color: 'var(--admin-muted)' }}></i>
          </a>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="page-heading"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
          <div className="topbar-actions">{actions}</div>
        </header>
        <div className="admin-body">
          {flash && <div className={'alert alert-' + flash.type}><i className="fa-solid fa-circle-check"></i> {flash.message}</div>}
          {children}
        </div>
      </main>
    </>
  );
}
