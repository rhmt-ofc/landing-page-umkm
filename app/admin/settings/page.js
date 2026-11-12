import { getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import Shell from '../_ui/Shell';
import { Form, F, Row, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pengaturan Warna, Logo & Identitas' };

const COLORS = [
  ['primary_color', 'Warna Utama (Primary / Tombol & Glow)', '#2563EB', 'Warna tombol utama, sorotan kartu, & aksen border.'],
  ['accent_color', 'Warna Aksen (Neon Cyan / Icon / Badge)', '#06B6D4', 'Warna icon fitur, teks gradient, & badge keunggulan.'],
  ['bg_dark', 'Warna Background Utama (Dark Canvas)', '#0B0E14', 'Warna latar belakang keseluruhan website.'],
  ['bg_card', 'Warna Permukaan Kartu (Card Surface)', '#161C26', 'Warna latar belakang kartu fitur & paket harga.'],
  ['border_color', 'Warna Garis Tepi (Card Border Stroke)', '#242F42', 'Garis stroke halus di sekeliling kartu & navbar.'],
  ['text_secondary', 'Warna Teks Sekunder (Subtitle & Body)', '#94A3B8', 'Warna deskripsi, paragraf, dan keterangan.'],
];

export default async function SettingsPage({ searchParams }) {
  const s = await getSettings();
  return (
    <Shell
      active="settings"
      title="Pengaturan Warna, Logo & Identitas"
      sub="Kustomisasi skema warna CSS, logo brand, dan informasi kontak landing page Anda."
      sp={searchParams}
      actions={
        <>
          <a href="/" target="_blank" className="btn btn-secondary btn-sm"><Ic n="eye" /> Pratinjau Website</a>
          <button type="submit" form="settings-form" className="btn btn-primary btn-sm"><Ic n="floppy-disk" /> Simpan Perubahan</button>
        </>
      }
    >
      <Form id="settings-form" h="settings.save" upload>
        <Card icon="palette" title="Kustomisasi Palet Warna Tema (CSS Variables)" sub="Ubah kode warna hex di bawah ini, seluruh komponen landing page (tombol, glow, background, kartu) akan berubah seketika.">
          <div className="admin-grid-3">
            {COLORS.map(([k, lb, def, help]) => {
              const val = s[k] || def;
              return (
                <div className="form-group" key={k}>
                  <label className="form-label">{lb}</label>
                  <div className="color-picker-group">
                    <input type="color" className="color-swatch-input" data-sync={k} defaultValue={val} />
                    <input type="text" id={k} name={k} className="form-control" defaultValue={val} required />
                  </div>
                  <div className="form-help">{help}</div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 20, padding: 22, borderRadius: 12, background: '#0E131E', border: '1px solid var(--admin-border)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 12 }}>
              <Ic n="wand-magic-sparkles" /> Pratinjau Komponen Warna Langsung
            </div>
            <div id="theme-preview-box" style={{ padding: 24, borderRadius: 14, background: 'var(--preview-bg-card, #161C26)', border: '1px solid var(--preview-border, #242F42)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--preview-accent, #06B6D4)', letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>CONTOH BADGE</span>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF' }}>Judul Kartu Berwarna Baru</h4>
                <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: 4 }}>Teks deskripsi akan tampak seperti ini di landing page pengunjung.</p>
              </div>
              <div>
                <button type="button" className="btn" style={{ background: 'var(--preview-primary, #2563EB)', color: '#FFFFFF', pointerEvents: 'none', padding: '10px 20px', fontSize: '0.88rem', borderRadius: 8 }}>
                  Contoh Tombol CTA
                </button>
              </div>
            </div>
          </div>
        </Card>

        <Card icon="image" title="Logo & Favicon Website" sub="Upload file logo dan ikon favicon (Format: SVG, PNG, WebP, JPG).">
          <Row>
            <div className="form-group">
              <label className="form-label">Logo Header Website</label>
              <div className="image-upload-box">
                <img id="logo-preview-img" className="preview-thumbnail" src={img(s.site_logo || 'assets/images/logo.svg')} alt="Logo" />
                <div style={{ flexGrow: 1 }}>
                  <input type="file" name="site_logo_file" className="form-control" accept="image/*" data-preview="logo-preview-img" />
                  <div className="form-help">Pilih gambar logo baru untuk mengganti logo default.</div>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Favicon Tab Browser</label>
              <div className="image-upload-box">
                <img id="favicon-preview-img" className="preview-thumbnail" style={{ width: 44, height: 44 }} src={img(s.site_favicon || 'assets/images/logo.svg')} alt="Favicon" />
                <div style={{ flexGrow: 1 }}>
                  <input type="file" name="site_favicon_file" className="form-control" accept="image/*" data-preview="favicon-preview-img" />
                  <div className="form-help">Ikon kecil yang muncul di tab browser pengguna.</div>
                </div>
              </div>
            </div>
          </Row>
          <Row>
            <F l="Judul Website (Browser Meta Title)" n="site_title" v={s.site_title ?? ''} req />
            <F l="Tagline Bisnis (Meta Description)" n="site_tagline" v={s.site_tagline ?? ''} req />
          </Row>
        </Card>

        <Card icon="address-book" title="Kontak & Tombol Aksi Navbar" sub="Kelola nomor WhatsApp, link media sosial, dan tujuan tombol aksi.">
          <Row>
            <F l="Teks Tombol Navbar (Kanan Atas)" n="nav_cta_text" v={s.nav_cta_text ?? 'Hubungi Kami'} req />
            <F l="Link Tujuan Tombol Navbar" n="nav_cta_link" v={s.nav_cta_link ?? 'https://wa.me/6281234567890'} req />
          </Row>
          <Row>
            <div className="form-group">
              <label className="form-label"><i className="fa-brands fa-whatsapp" style={{ color: '#25D366' }}></i> Nomor WhatsApp Bisnis</label>
              <input type="text" name="contact_whatsapp" className="form-control" placeholder="Contoh: 6281234567890 (Gunakan kode negara 62)" defaultValue={s.contact_whatsapp ?? ''} />
              <div className="form-help">Format angka tanpa tanda &apos;+&apos; atau spasi (contoh: 6281234567890).</div>
            </div>
            <F l=" Alamat Email" n="contact_email" t="email" ph="halo@umkmdigital.id" v={s.contact_email ?? ''}><Ic n="envelope" style={{ color: '#38BDF8' }} /></F>
            <F l=" Akun Telegram Support" n="contact_telegram" ph="username_telegram" v={s.contact_telegram ?? ''}><i className="fa-brands fa-telegram" style={{ color: '#229ED9' }}></i></F>
            <F l=" URL Instagram" n="instagram_url" t="url" ph="https://instagram.com/umkmdigital" v={s.instagram_url ?? ''}><i className="fa-brands fa-instagram" style={{ color: '#E1306C' }}></i></F>
          </Row>
          <F l="Deskripsi Singkat Footer" n="footer_text" rows={3} v={s.footer_text ?? ''} />
          <F l="Teks Hak Cipta (Copyright Footer)" n="copyright_text" v={s.copyright_text ?? ''} />
        </Card>

        <div style={{ textAlign: 'right', marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1rem' }}>
            <Ic n="floppy-disk" /> Simpan Semua Pengaturan
          </button>
        </div>
      </Form>
    </Shell>
  );
}
