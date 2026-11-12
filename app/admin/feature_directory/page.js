import { q } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Direktori Fitur Lengkap' };

const CAT_OPTS = [
  ['transaksi', 'Transaksi & Otomasi'],
  ['pembayaran', 'Pembayaran'],
  ['supplier', 'Produk & Supplier'],
  ['marketing', 'Toko & Marketing'],
  ['reseller', 'Member & Reseller'],
  ['laporan', 'Laporan & Analitik'],
];

export default async function FeatureDirectoryPage({ searchParams }) {
  const items = await q('SELECT * FROM expanded_features ORDER BY category_code ASC, sort_order ASC, id ASC');
  const cats = {};
  for (const it of items) cats[it.category_code] = it.category_name;

  return (
    <Shell
      active="feature_directory"
      title="Kelola Direktori Fitur Lengkap (fitur.php)"
      sub="Katalog fitur mendalam halaman fitur.php (maksimal 4 kartu per baris dengan filter kategori di atas)."
      sp={searchParams}
      actions={<TopBtns modal="addDirModal" addLabel="Tambah Fitur" form="dir-form" saveLabel="Simpan Semua Fitur" />}
    >
      <div className="admin-filter-tabs">
        <button type="button" className="admin-tab-btn active" data-dir-filter="all">Semua Kategori ({items.length})</button>
        {Object.entries(cats).map(([code, name]) => (
          <button key={code} type="button" className="admin-tab-btn" data-dir-filter={code}>{name}</button>
        ))}
      </div>

      <Form id="dir-form" h="feature_directory.update_all">
        <div className="admin-grid-4">
          {items.map((it) => (
            <div className="admin-card admin-dir-card" key={it.id} data-dir={it.category_code} style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span className="sidebar-badge" style={{ fontSize: '0.78rem', borderRadius: 6, padding: '4px 10px' }}>{it.category_name}</span>
                <Del page="feature_directory" id={it.id} msg="Hapus fitur ini?" />
              </div>
              <Row>
                <F l="Kode Tab" n={`items[${it.id}][category_code]`} v={it.category_code} req />
                <F l="Nama Kategori" n={`items[${it.id}][category_name]`} v={it.category_name} req />
              </Row>
              <F l="Judul Fitur" n={`items[${it.id}][title]`} v={it.title} req />
              <F l="Penjelasan" n={`items[${it.id}][description]`} v={it.description} rows={3} req />
              <Row>
                <F l="Icon FontAwesome" n={`items[${it.id}][icon]`} v={it.icon} req style={{ marginBottom: 0 }} />
                <F l="Urutan" n={`items[${it.id}][sort_order]`} t="number" v={it.sort_order} style={{ marginBottom: 0 }} />
              </Row>
            </div>
          ))}
        </div>
      </Form>

      <Modal id="addDirModal" title="Tambah Fitur ke Halaman Katalog (fitur.php)" h="feature_directory.add" submit="Tambahkan Fitur">
        <Row>
          <div className="form-group">
            <label className="form-label">Kategori</label>
            <select name="category_code" className="form-control" defaultValue="transaksi" data-cat-name="1">
              {CAT_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input type="hidden" name="category_name" defaultValue="Transaksi & Otomasi" />
          </div>
          <F l="Icon FontAwesome" n="icon" v="circle-check" req />
          <F l="Urutan" n="sort_order" t="number" v={1} />
        </Row>
        <F l="Judul Fitur" n="title" ph="Contoh: Webhook Realtime Callback" req />
        <F l="Deskripsi" n="description" rows={3} ph="Tuliskan keterangan fitur..." req />
      </Modal>
    </Shell>
  );
}
