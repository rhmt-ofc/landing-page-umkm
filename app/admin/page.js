import { q } from '../../lib/db';
import Shell from './_ui/Shell';
import { Card, Ic } from './_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Overview' };

const STATS = [
  ['Paket Layanan', 'plans', 'Paket', 'tags', 'rgba(37, 99, 235, 0.15)', '#38BDF8', '/admin/pricing', 'Kelola Harga'],
  ['Item Portofolio', 'portfolio', 'Proyek', 'layer-group', 'rgba(16, 185, 129, 0.15)', '#34D399', '/admin/portfolio', 'Kelola Portofolio'],
  ['Ulasan Pelanggan', 'reviews', 'Ulasan', 'comments', 'rgba(245, 158, 11, 0.15)', '#FBBF24', '/admin/reviews', 'Kelola Ulasan'],
  ['Pertanyaan (FAQ)', 'faqs', 'Tanya Jawab', 'circle-question', 'rgba(139, 92, 246, 0.15)', '#A78BFA', '/admin/faq', 'Kelola FAQ'],
];

const SHORTCUTS = [
  ['/admin/settings', 'palette', 'Palet Warna & Logo', 'Ubah warna tombol, background dark, kartu, teks, serta upload logo & favicon website.'],
  ['/admin/hero', 'star', 'Hero Banner & Mockup', 'Edit judul utama "Your Business, Our Expertise", tombol CTA WhatsApp, dan upload gambar mockup laptop/HP.'],
  ['/admin/pricing', 'tags', 'Paket Harga & Promo', 'Atur harga paket Silver, Gold, Platinum, VIP, diskon coret, badge popular, dan rincian fitur tiap paket.'],
  ['/admin/portfolio', 'layer-group', 'Galeri Portofolio', 'Upload screenshot website klien (Lukifays, Vouchershop, dll), kategori filter, dan tautan demo langsung.'],
  ['/admin/reviews', 'comments', 'Ulasan & Testimoni Klien', 'Kelola ulasan bintang 5 pelanggan, nama toko klien, foto profil, badge terverifikasi, dan filter kategori.'],
  ['/admin/feature_directory', 'list-check', 'Direktori Fitur Lengkap', 'Kelola direktori fitur komprehensif berdasarkan kategori: Transaksi, Pembayaran, Reseller, Laporan, dll.'],
];

export default async function Dashboard({ searchParams }) {
  const [p, po, pl, fq, rv] = await Promise.all([
    q('SELECT COUNT(*)::int c FROM partners'),
    q('SELECT COUNT(*)::int c FROM portfolio'),
    q('SELECT COUNT(*)::int c FROM pricing_plans'),
    q('SELECT COUNT(*)::int c FROM faqs'),
    q('SELECT COUNT(*)::int c FROM reviews').catch(() => [{ c: 0 }]),
  ]);
  const counts = { partners: p[0]?.c || 0, portfolio: po[0]?.c || 0, plans: pl[0]?.c || 0, faqs: fq[0]?.c || 0, reviews: rv[0]?.c || 0 };

  return (
    <Shell
      active=""
      title="Selamat Datang di Panel Admin"
      sub="Kelola seluruh elemen teks, palet warna tema, gambar, dan fitur landing page Anda secara instan."
      sp={searchParams}
      actions={
        <>
          <a href="/" target="_blank" className="btn btn-secondary btn-sm"><Ic n="arrow-up-right-from-square" /> Buka Website</a>
          <a href="/admin/settings" className="btn btn-primary btn-sm"><Ic n="palette" /> Atur Warna &amp; Tema</a>
        </>
      }
    >
      <div className="admin-card" style={{ borderLeft: '4px solid var(--admin-accent)', background: 'linear-gradient(90deg, rgba(6, 182, 212, 0.08) 0%, var(--admin-card) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF' }}>
              <Ic n="database" style={{ color: 'var(--admin-accent)', marginRight: 8 }} />
              Status Database: <span style={{ color: '#38BDF8' }}>POSTGRESQL AKTIF</span>
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#94A3B8', marginTop: 4 }}>
              Sistem berjalan di Next.js 14 + Neon Postgres. Semua perubahan yang Anda simpan di panel ini akan langsung terupdate di halaman depan secara real-time.
            </p>
          </div>
          <div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', padding: '6px 14px', borderRadius: 9999, fontWeight: 700, fontSize: '0.8rem' }}>
              <Ic n="circle" style={{ fontSize: '0.55rem' }} /> Sinkronisasi 100% Siap
            </span>
          </div>
        </div>
      </div>

      <div className="form-row" style={{ marginBottom: 28 }}>
        {STATS.map(([lb, k, unit, ic, bg, col, href, cta]) => (
          <div className="admin-card" key={k} style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>{lb}</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>{counts[k]} {unit}</div>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: col, fontSize: '1.3rem' }}>
                <Ic n={ic} />
              </div>
            </div>
            <div style={{ marginTop: 14, borderTop: '1px solid var(--admin-border)', paddingTop: 10 }}>
              <a href={href} style={{ color: 'var(--admin-accent)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>{cta} &rarr;</a>
            </div>
          </div>
        ))}
      </div>

      <Card title="Pintasan Pengaturan Bagian Landing Page" sub="Pilih bagian yang ingin Anda edit teks, foto, maupun susunannya.">
        <div className="form-row">
          {SHORTCUTS.map(([href, ic, t, d]) => (
            <a key={href} href={href} className="admin-card" style={{ textDecoration: 'none', borderColor: 'rgba(37, 99, 235, 0.4)', background: 'rgba(37, 99, 235, 0.05)', transition: 'transform 0.2s ease' }}>
              <Ic n={ic} style={{ fontSize: '1.6rem', color: '#38BDF8', marginBottom: 12, display: 'block' }} />
              <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}>{t}</h4>
              <p style={{ color: '#94A3B8', fontSize: '0.85rem' }}>{d}</p>
            </a>
          ))}
        </div>
      </Card>
    </Shell>
  );
}
