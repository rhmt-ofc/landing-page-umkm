import { q, one } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Hero & Auto-Slider Showcase' };

export default async function HeroPage({ searchParams }) {
  const [hero, slides] = await Promise.all([
    one('SELECT * FROM hero_section WHERE id = 1'),
    q('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC'),
  ]);
  const h = hero || {};

  return (
    <Shell
      active="hero"
      title="Kelola Hero & Auto-Slider Showcase"
      sub="Edit teks headline utama dan kelola beberapa gambar slide mockup (Browser Desktop + Mobile) agar auto-slide."
      sp={searchParams}
      actions={<TopBtns modal="addHeroSlideModal" addLabel="Tambah Slide Mockup" form="hero-form" saveLabel="Simpan Perubahan Hero" />}
    >
      <Form id="hero-form" h="hero.update_hero">
        <Card icon="pen-nib" title="Teks Headline & Tombol Aksi" sub="Semua teks pembuka di layar utama landing page.">
          <div className="form-group">
            <label className="form-label">Label Kecil (Atas Headline)</label>
            <input type="text" name="badge_text" className="form-control" defaultValue={h.badge_text ?? ''} required />
            <div className="form-help">Teks label bersih di atas judul utama (Contoh: LAYANAN PEMBUATAN WEBSITE RESELLER).</div>
          </div>
          <F l="Judul Utama (Headline Besar)" n="title" v={h.title ?? ''} req style={{}} />
          <F l="Sub-Headline (Penjelasan Singkat)" n="subtitle" rows={4} v={h.subtitle ?? ''} req />
          <Row>
            <F l="Teks Tombol Utama (Primary Button)" n="btn_primary_text" v={h.btn_primary_text ?? ''} req />
            <F l="Link Tujuan Tombol Utama" n="btn_primary_link" v={h.btn_primary_link ?? ''} req />
          </Row>
          <Row>
            <F l="Teks Tombol Kedua (Secondary Button)" n="btn_secondary_text" v={h.btn_secondary_text ?? ''} req />
            <F l="Link Tujuan Tombol Kedua" n="btn_secondary_link" v={h.btn_secondary_link ?? ''} req />
          </Row>
        </Card>

        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title"><Ic n="images" style={{ color: 'var(--admin-accent)', marginRight: 8 }} /> Daftar Slide Mockup Hero (Auto-Slide)</h2>
              <p className="admin-card-subtitle">Upload beberapa screenshot agar showcase browser &amp; smartphone di samping hero berganti otomatis.</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" data-open="addHeroSlideModal">
              <Ic n="plus" /> Tambah Slide
            </button>
          </div>

          <div className="admin-grid-3">
            {slides.map((s, idx) => (
              <div key={s.id} style={{ background: '#0F141F', border: '1px solid var(--admin-border)', borderRadius: 10, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="sidebar-badge">SLIDE #{idx + 1}</span>
                  <Del page="hero" id={s.id} msg="Hapus slide ini?" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 10, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)', marginBottom: 4 }}>Preview Desktop</div>
                    <img src={img(s.desktop_image)} alt="Desktop Slide" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 6, border: '1px solid var(--admin-border)' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)', marginBottom: 4 }}>Preview Mobile</div>
                    <img src={img(s.mobile_image || s.desktop_image)} alt="Mobile Slide" style={{ width: '100%', aspectRatio: '9/16', maxHeight: 92, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--admin-border)' }} />
                  </div>
                </div>

                <F l="URL Bar Browser Mockup" n={`slides[${s.id}][url_label]`} v={s.url_label ?? ''} style={{ marginBottom: 10 }} />
                <F l="Judul / Keterangan Slide" n={`slides[${s.id}][caption]`} v={s.caption ?? ''} style={{ marginBottom: 10 }} />
                <F l="Urutan" n={`slides[${s.id}][sort_order]`} t="number" v={s.sort_order} style={{ marginBottom: 0 }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'right', marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>
            <Ic n="floppy-disk" /> Simpan Semua Perubahan Hero
          </button>
        </div>
      </Form>

      <Modal id="addHeroSlideModal" title="Tambah Slide Auto-Slider Hero" h="hero.add_slide" upload submit="Upload Slide" submitIcon="upload">
        <div className="form-group">
          <label className="form-label">Gambar Tampilan Desktop (Wajib)</label>
          <input type="file" name="desktop_image_file" className="form-control" accept="image/*" required />
          <div className="form-help">Tampil di jendela browser utama (Rasio landscape 16:10, format PNG/JPG/WebP/SVG).</div>
        </div>
        <div className="form-group">
          <label className="form-label">Gambar Tampilan Mobile (Opsional)</label>
          <input type="file" name="mobile_image_file" className="form-control" accept="image/*" />
          <div className="form-help">Tampil di bingkai HP pojok kanan bawah. Jika kosong, otomatis memakai gambar desktop.</div>
        </div>
        <Row>
          <F l="Teks URL di Address Bar" n="url_label" v="lukifays.id/store-demo" req />
          <F l="Urutan Tampil" n="sort_order" t="number" v={slides.length + 1} />
        </Row>
        <F l="Keterangan / Alt Gambar" n="caption" ph="Contoh: Tampilan Katalog Mobile Legends" />
      </Modal>
    </Shell>
  );
}
