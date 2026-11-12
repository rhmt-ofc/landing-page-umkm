import { q, getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Showcase Fitur Interaktif' };

export default async function ShowcasePage({ searchParams }) {
  const [s, tabs] = await Promise.all([
    getSettings(),
    q('SELECT * FROM showcase_tabs ORDER BY sort_order ASC, id ASC'),
  ]);
  const enabled = (s.showcase_enabled ?? '1') === '1';

  return (
    <Shell
      active="showcase"
      title="Kelola Showcase Fitur (Customable / Checkout / Dashboard)"
      sub="Aktif/nonaktifkan section showcase di landing page serta edit gambar tab pratinjau browser."
      sp={searchParams}
      actions={<TopBtns modal="addShowcaseTabModal" addLabel="Tambah Tab Preview" form="showcase-form" saveLabel="Simpan Showcase" />}
    >
      <Form id="showcase-form" h="showcase.update_all" upload>
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2 className="admin-card-title"><Ic n="toggle-on" style={{ color: 'var(--admin-accent)', marginRight: 8 }} /> Status Tampil (ON / OFF) &amp; Judul</h2>
              <p className="admin-card-subtitle">Anda dapat menyembunyikan section ini sewaktu-waktu jika belum diperlukan.</p>
            </div>
            <label className="admin-switch" style={{ background: '#0F141F', padding: '10px 16px', border: '1px solid var(--admin-border)', borderRadius: 8 }}>
              <input type="checkbox" name="showcase_enabled" value="1" defaultChecked={enabled} />
              <strong style={{ color: '#FFFFFF', fontSize: '0.9rem' }}>Tampilkan Section Showcase (ON)</strong>
            </label>
          </div>
          <F l="Judul Utama Showcase" n="showcase_title" v={s.showcase_title ?? 'Nikmati berbagai macam fitur yang telah kami sediakan disini'} req />
          <F l="Sub-Judul Showcase" n="showcase_subtitle" rows={2} v={s.showcase_subtitle ?? ''} req style={{ marginBottom: 0 }} />
        </div>

        <div className="admin-grid-3">
          {tabs.map((tab) => (
            <div className="admin-card" key={tab.id} style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="sidebar-badge">TAB #{tab.sort_order}</span>
                <Del page="showcase" id={tab.id} msg="Hapus tab preview ini?" />
              </div>
              <div style={{ marginBottom: 14 }}>
                <img id={`tab-preview-${tab.id}`} src={img(tab.image)} alt="Preview" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--admin-border)' }} />
              </div>
              <F l="Nama Tab (Contoh: Customable / Checkout)" n={`tabs[${tab.id}][tab_label]`} v={tab.tab_label} req />
              <Row>
                <F l="URL Address Bar" n={`tabs[${tab.id}][address_url]`} v={tab.address_url} />
                <F l="Urutan" n={`tabs[${tab.id}][sort_order]`} t="number" v={tab.sort_order} />
              </Row>
              <F l="Ganti Screenshot Preview Tab" n={`tab_image_${tab.id}`} t="file" data-preview={`tab-preview-${tab.id}`} />
              <F l="Caption Penjelasan (Bawah Browser)" n={`tabs[${tab.id}][caption]`} rows={2} v={tab.caption} style={{ marginBottom: 0 }} />
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'right', marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>
            <Ic n="floppy-disk" /> Simpan Semua Pengaturan Showcase
          </button>
        </div>
      </Form>

      <Modal id="addShowcaseTabModal" title="Tambah Tab Pratinjau Browser" h="showcase.add_tab" upload submit="Tambah Tab">
        <Row>
          <F l="Nama Tab" n="tab_label" ph="Contoh: Laporan Profit" req />
          <F l="Urutan" n="sort_order" t="number" v={tabs.length + 1} />
        </Row>
        <F l="URL Address Bar Dummy" n="address_url" ph="admin.lukifays-store.com/laporan" />
        <F l="Upload Screenshot Fitur" n="image_file" t="file" req />
        <F l="Caption Penjelasan Singkat" n="caption" rows={2} ph="Penjelasan ringkas mengenai tab fitur ini..." />
      </Modal>
    </Shell>
  );
}
