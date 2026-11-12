import { q, getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import { remove } from '../../../lib/admin-actions';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Partner & Supplier H2H' };

const MODES = [
  ['logo_text', 'Logo + Teks'],
  ['logo_only', 'Hanya Logo Gambar'],
  ['text_only', 'Hanya Teks Brand'],
];
const MODE_MAP = Object.fromEntries(MODES);

export default async function PartnersPage({ searchParams }) {
  const [s, partners] = await Promise.all([
    getSettings(),
    q('SELECT * FROM partners ORDER BY sort_order ASC, id ASC'),
  ]);

  return (
    <Shell
      active="partners"
      title="Kelola Partner & Supplier H2H"
      sub="Upload logo supplier dan pilih mode tampil: Logo + Teks, Hanya Logo, atau Hanya Teks."
      sp={searchParams}
      actions={<TopBtns modal="addPartnerModal" addLabel="Tambah Supplier" />}
    >
      <Card icon="heading" title="Judul Section Supplier" sub="Ubah teks judul kecil yang tampil di atas animasi berjalan logo supplier." style={{ marginBottom: 24 }}>
        <Form h="partners.update_title" style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <F l="Teks Judul" n="partners_title" v={s.partners_title ?? 'TERINTEGRASI DENGAN SUPPLIER TERNAMA'} req style={{ flex: 1, minWidth: 280, marginBottom: 0 }} />
          <button type="submit" className="btn btn-primary" style={{ marginBottom: 0 }}>
            <Ic n="floppy-disk" /> Simpan Judul
          </button>
        </Form>
      </Card>

      <Card icon="handshake" title="Daftar Brand & Supplier Terpasang" sub={`Total ${partners.length} partner aktif tampil di bawah section Hero.`}>
        <form action={remove}>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th width="70">Urutan</th>
                  <th>Pratinjau Tampilan</th>
                  <th>Nama Brand</th>
                  <th>Mode Tampilan</th>
                  <th width="140">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {partners.map((p) => {
                  const mode = p.display_mode || 'logo_text';
                  return (
                    <tr key={p.id}>
                      <td><strong>#{p.sort_order}</strong></td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                          {mode !== 'text_only' && p.logo_image && (
                            <img src={img(p.logo_image)} alt={p.name} style={{ height: 30, width: 'auto', maxWidth: 140, objectFit: 'contain' }} />
                          )}
                          {(mode !== 'logo_only' || !p.logo_image) && (
                            <strong style={{ color: '#FFFFFF', fontSize: '0.95rem' }}>{p.name}</strong>
                          )}
                        </div>
                      </td>
                      <td><strong>{p.name}</strong></td>
                      <td>
                        <span className="sidebar-badge" style={{ borderRadius: 6, padding: '4px 10px' }}>
                          {MODE_MAP[mode] || 'Logo + Teks'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            data-open="editPartnerModal"
                            data-fill={JSON.stringify({ id: p.id, name: p.name, display_mode: mode, sort_order: p.sort_order })}
                          >
                            <Ic n="pen" />
                          </button>
                          <Del page="partners" id={p.id} msg="Hapus partner ini?" />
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

      <Modal id="addPartnerModal" title="Tambah Supplier / Partner Baru" h="partners.add" upload submit="Simpan Partner">
        <F l="Nama Brand / Supplier" n="name" ph="Contoh: Digiflazz / UniPin / Razer Gold" req />
        <Row>
          <F l="Mode Tampilan di Website" n="display_mode" v="logo_text" opts={MODES} />
          <F l="Urutan Tampil" n="sort_order" t="number" v={partners.length + 1} />
        </Row>
        <div className="form-group">
          <label className="form-label">Upload Logo (PNG / SVG / WebP)</label>
          <input type="file" name="logo_file" className="form-control" accept="image/*" />
          <div className="form-help">Disarankan logo transparan format PNG atau SVG agar menyatu dengan background gelap.</div>
        </div>
      </Modal>

      <Modal id="editPartnerModal" title="Edit Supplier" icon="pen-to-square" h="partners.edit" upload submit="Simpan Perubahan" submitIcon="floppy-disk">
        <input type="hidden" name="id" />
        <F l="Nama Brand / Supplier" n="name" req />
        <Row>
          <F l="Mode Tampilan di Website" n="display_mode" v="logo_text" opts={MODES} />
          <F l="Urutan Tampil" n="sort_order" t="number" />
        </Row>
        <div className="form-group">
          <label className="form-label">Ganti File Logo (Opsional)</label>
          <input type="file" name="logo_file" className="form-control" accept="image/*" />
          <div className="form-help">Biarkan kosong jika tetap memakai logo yang sekarang terpasang.</div>
        </div>
      </Modal>
    </Shell>
  );
}
