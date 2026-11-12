import { q, getSettings } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola "Apa yang Anda Dapatkan"' };

export default async function FeaturesPage({ searchParams }) {
  const [s, features] = await Promise.all([
    getSettings(),
    q('SELECT * FROM feature_highlights ORDER BY category ASC, sort_order ASC, id ASC'),
  ]);
  const tab1 = s.features_tab_1 || 'Website';
  const tab2 = s.features_tab_2 || 'Poster Design';
  const tab3 = s.features_tab_3 || 'Character';
  const allTabs = [tab1, tab2, tab3];
  const tabOpts = allTabs.map((t) => [t, t]);

  return (
    <Shell
      active="features"
      title='Kelola "Apa yang Anda Dapatkan"'
      sub='Kelola 3 opsi tab kategori (maks. 8 fitur per tab; tombol "Lihat Semua Fitur" khusus Tab 1).'
      sp={searchParams}
      actions={<TopBtns modal="addHighlightModal" addLabel="Tambah Fitur" form="features-form" saveLabel="Simpan Semua Perubahan" />}
    >
      <Form id="features-form" h="features.update_all">
        <div className="admin-card" style={{ marginBottom: 24 }}>
          <div className="admin-card-header" style={{ marginBottom: 14, paddingBottom: 10 }}>
            <div>
              <h2 className="admin-card-title"><Ic n="sliders" style={{ color: 'var(--admin-accent)' }} /> Nama 3 Opsi Tab Kategori</h2>
              <p className="admin-card-subtitle">Pilihan 1 (kiri) otomatis menampilkan tombol &quot;Lihat Semua Fitur&quot; di bawah gridnya.</p>
            </div>
          </div>
          <div className="admin-grid-3">
            <F l="Tab 1 (Utama - Ada Lihat Semua Fitur)" n="features_tab_1" v={tab1} req style={{ marginBottom: 0 }} />
            <F l="Tab 2 (Tanpa Tombol Lihat Semua)" n="features_tab_2" v={tab2} req style={{ marginBottom: 0 }} />
            <F l="Tab 3 (Tanpa Tombol Lihat Semua)" n="features_tab_3" v={tab3} req style={{ marginBottom: 0 }} />
          </div>
        </div>

        <div className="admin-filter-tabs">
          <button type="button" className="admin-tab-btn active" data-cat-filter="all">Semua Tab ({features.length})</button>
          {allTabs.map((tName) => (
            <button key={tName} type="button" className="admin-tab-btn" data-cat-filter={tName}>{tName}</button>
          ))}
        </div>

        <div className="admin-grid-4">
          {features.map((f) => {
            const fCat = f.category || tab1;
            return (
              <div className="admin-card admin-feat-item" key={f.id} data-cat={fCat} style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="sidebar-badge" style={{ borderRadius: 6, padding: '3px 9px' }}>{fCat}</span>
                  <Del page="features" id={f.id} msg="Hapus fitur ini?" />
                </div>
                <F l="Kategori Tab" n={`features[${f.id}][category]`} v={fCat} opts={tabOpts} />
                <Row>
                  <F l="Icon FA" n={`features[${f.id}][icon]`} v={f.icon} req />
                  <F l="Urutan" n={`features[${f.id}][sort_order]`} t="number" v={f.sort_order} />
                </Row>
                <F l="Judul Fitur" n={`features[${f.id}][title]`} v={f.title} req />
                <F l="Deskripsi" n={`features[${f.id}][description]`} v={f.description} rows={3} req style={{ marginBottom: 0 }} />
              </div>
            );
          })}
        </div>
      </Form>

      <Modal id="addHighlightModal" title='Tambah Kartu "Apa yang Anda Dapatkan"' h="features.add" submit="Tambah Fitur">
        <Row>
          <F l="Kategori Tab" n="category" v={tab1} opts={tabOpts} />
          <F l="Urutan Tampil" n="sort_order" t="number" v={8} />
        </Row>
        <Row>
          <F l="Nama Icon FontAwesome" n="icon" ph="bolt, shield-halved, tag" v="circle-check" req />
          <F l="Judul Fitur" n="title" ph="Contoh: Validasi ID Instan" req />
        </Row>
        <F l="Deskripsi Singkat" n="description" rows={3} ph="Jelaskan manfaat fitur..." req />
      </Modal>
    </Shell>
  );
}
