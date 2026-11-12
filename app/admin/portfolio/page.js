import { q } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import { remove } from '../../../lib/admin-actions';
import Shell from '../_ui/Shell';
import { F, Row, Modal, TopBtns, Del, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Portofolio Proyek' };

const CATS = [['Website', 'Website'], ['Poster Design', 'Poster Design'], ['Character', 'Character']];
const ACTS = [['modal', 'Buka Pop-up Detail Proyek (Modal)'], ['link', 'Langsung Buka Link Demo Website']];

export default async function PortfolioPage({ searchParams }) {
  const portfolio = await q('SELECT * FROM portfolio ORDER BY sort_order ASC, id ASC');

  return (
    <Shell
      active="portfolio"
      title="Kelola Portofolio Proyek"
      sub="Kelola website klien, desain poster, atau karakter maskot serta pilih aksi klik (Pop-up Modal atau Buka Link)."
      sp={searchParams}
      actions={<TopBtns modal="addPortfolioModal" addLabel="Tambah Portofolio" />}
    >
      <Card icon="layer-group" title="Daftar Portofolio Aktif" sub={`Total ${portfolio.length} proyek terpasang pada slider portofolio landing page.`}>
        <form action={remove}>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th width="70">Urutan</th>
                  <th width="110">Thumbnail</th>
                  <th>Judul &amp; Deskripsi</th>
                  <th>Kategori</th>
                  <th>Aksi Preview Website</th>
                  <th width="130">Kelola</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((p) => {
                  const actType = p.action_type || 'modal';
                  return (
                    <tr key={p.id}>
                      <td><strong>#{p.sort_order}</strong></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {p.logo_image && (
                            <img src={img(p.logo_image)} alt="Logo" style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--admin-border)' }} title="Logo Brand" />
                          )}
                          <img src={img(p.image)} alt="Thumb" style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--admin-border)' }} />
                        </div>
                      </td>
                      <td>
                        <strong style={{ color: '#FFFFFF', fontSize: '0.96rem' }}>{p.title}</strong>
                        <div style={{ fontSize: '0.82rem', color: 'var(--admin-muted)', marginTop: 4, maxWidth: 380 }}>
                          {(p.description || '').slice(0, 95)}...
                        </div>
                        {p.tags && <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: 4 }}>{p.tags}</div>}
                      </td>
                      <td>
                        <span className="sidebar-badge" style={{ borderRadius: 6, padding: '4px 10px' }}>{p.category}</span>
                      </td>
                      <td>
                        {actType === 'link' ? (
                          <span style={{ color: '#34D399', fontSize: '0.82rem', fontWeight: 700 }}><Ic n="link" /> Buka Link Langsung</span>
                        ) : (
                          <span style={{ color: '#60A5FA', fontSize: '0.82rem', fontWeight: 700 }}><Ic n="window-restore" /> Pop-up Preview Modal</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            data-open="editPortfolioModal"
                            data-fill={JSON.stringify({
                              id: p.id,
                              title: p.title,
                              category: p.category,
                              description: p.description,
                              tags: p.tags,
                              demo_url: p.demo_url,
                              action_type: actType,
                              sort_order: p.sort_order,
                            })}
                          >
                            <Ic n="pen" />
                          </button>
                          <Del page="portfolio" id={p.id} msg="Hapus portofolio ini?" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </form>
      </Card>

      <Modal id="addPortfolioModal" title="Tambah Portofolio Baru" h="portfolio.add" upload submit="Simpan Portofolio">
        <Row>
          <F l="Judul Proyek / Nama Toko" n="title" ph="Contoh: Lukifays Store" req />
          <F l="Kategori Tab" n="category" v="Website" opts={CATS} req />
        </Row>
        <Row>
          <F l='Aksi Saat "Preview Website" Diklik' n="action_type" v="modal" opts={ACTS} />
          <F l="Urutan Tampil" n="sort_order" t="number" v={portfolio.length + 1} />
        </Row>
        <Row>
          <F l="Upload Screenshot / Banner (16:10)" n="image_file" t="file" req />
          <div className="form-group">
            <label className="form-label">Upload Logo Klien (Opsional, 1:1)</label>
            <input type="file" name="logo_file" className="form-control" accept="image/*" />
            <div className="form-help">Ikon logo kecil yang muncul di sebelah judul proyek.</div>
          </div>
        </Row>
        <F l="URL Demo / Link Tujuan" n="demo_url" ph="https://lukifays.store" v="#" />
        <F l="Deskripsi Proyek (Tampil di Pop-up)" n="description" rows={3} ph="Jelaskan fitur atau hasil kerja proyek ini..." req />
        <F l="Tags / Teknologi (Pisahkan Koma)" n="tags" ph="Top Up Game, Payment Gateway, Multi-Supplier" />
      </Modal>

      <Modal id="editPortfolioModal" title="Edit Portofolio" icon="pen-to-square" h="portfolio.edit" upload submit="Simpan Perubahan" submitIcon="floppy-disk">
        <input type="hidden" name="id" />
        <Row>
          <F l="Judul Proyek / Nama Toko" n="title" req />
          <F l="Kategori Tab" n="category" v="Website" opts={CATS} />
        </Row>
        <Row>
          <F l='Aksi Saat "Preview Website" Diklik' n="action_type" v="modal" opts={ACTS} />
          <F l="Urutan Tampil" n="sort_order" t="number" />
        </Row>
        <Row>
          <div className="form-group">
            <label className="form-label">Ganti Screenshot / Banner (Opsional)</label>
            <input type="file" name="image_file" className="form-control" accept="image/*" />
            <div className="form-help">Biarkan kosong jika tetap menggunakan gambar saat ini.</div>
          </div>
          <div className="form-group">
            <label className="form-label">Ganti Logo Klien (Opsional)</label>
            <input type="file" name="logo_file" className="form-control" accept="image/*" />
            <div className="form-help">Biarkan kosong jika tidak ingin mengganti logo.</div>
          </div>
        </Row>
        <F l="URL Demo / Link Tujuan" n="demo_url" />
        <F l="Deskripsi Proyek (Tampil di Pop-up)" n="description" rows={3} req />
        <F l="Tags / Teknologi (Pisahkan Koma)" n="tags" />
      </Modal>
    </Shell>
  );
}
