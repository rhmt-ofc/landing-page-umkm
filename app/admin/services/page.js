import { q } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Layanan & Tab Fitur' };

export default async function ServicesPage({ searchParams }) {
  const [services, cards] = await Promise.all([
    q('SELECT * FROM services ORDER BY sort_order ASC, id ASC'),
    q('SELECT * FROM service_cards ORDER BY service_id ASC, sort_order ASC, id ASC'),
  ]);
  const byService = {};
  for (const c of cards) (byService[c.service_id] ||= []).push(c);
  const srvOpts = services.map((s) => [s.id, s.title]);

  return (
    <Shell
      active="services"
      title='Kelola "Apa Saja yang kami kerjakan"'
      sub="Kustomisasi 3 Tab Layanan Utama dan isi kartu penjelasannya (polosan bersih tanpa ikon)."
      sp={searchParams}
      actions={<TopBtns modal="addServiceCardModal" addLabel="Tambah Kartu Fitur" />}
    >
      <div className="admin-card" style={{ marginBottom: 32 }}>
        <div className="admin-card-header">
          <h2 className="admin-card-title"><Ic n="layer-group" style={{ color: 'var(--admin-primary)' }} /> 3 Tab Layanan Utama</h2>
        </div>

        <Form h="services.update_services">
          <div className="admin-grid-3">
            {services.map((srv) => (
              <div key={srv.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--admin-border)', borderRadius: 10, padding: 18 }}>
                <div style={{ marginBottom: 14 }}>
                  <strong style={{ color: '#FFFFFF', fontSize: '1rem' }}>{srv.title}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--admin-muted)' }}>Tab #{srv.id}</div>
                </div>
                <F l="Judul Tab" n={`services[${srv.id}][title]`} v={srv.title} req />
                <F l="Deskripsi Singkat" n={`services[${srv.id}][description]`} rows={2} v={srv.description} />
                <Row>
                  <F l="No. Langkah" n={`services[${srv.id}][step_number]`} v={srv.step_number} style={{ marginBottom: 0 }} />
                  <F l="Urutan" n={`services[${srv.id}][sort_order]`} t="number" v={srv.sort_order} style={{ marginBottom: 0 }} />
                </Row>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, textAlign: 'right' }}>
            <button type="submit" className="btn btn-primary"><Ic n="floppy-disk" /> Simpan Perubahan 3 Tab</button>
          </div>
        </Form>
      </div>

      {services.map((srv) => {
        const list = byService[srv.id] || [];
        return (
          <div className="admin-card" key={srv.id} style={{ marginBottom: 28 }}>
            <div className="admin-card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>Kartu Isi: {srv.title}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--admin-muted)' }}>{list.length} kartu aktif</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" data-open="addServiceCardModal" data-sel={srv.id}>
                <Ic n="plus" /> Tambah ke {srv.title}
              </button>
            </div>

            <Form h="services.update_cards">
              <div className="admin-grid-3">
                {list.length ? list.map((c) => (
                  <div key={c.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--admin-border)', borderRadius: 10, padding: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--admin-accent)', fontWeight: 700 }}>KARTU #{c.id}</span>
                      <Del page="services" id={c.id} msg="Hapus kartu ini?" style={{ padding: '2px 8px', fontSize: '0.75rem' }} />
                    </div>
                    <F l="Judul Kartu" n={`cards[${c.id}][title]`} v={c.title} req style={{ marginBottom: 10 }} />
                    <F l="Deskripsi" n={`cards[${c.id}][description]`} rows={3} v={c.description} style={{ marginBottom: 10 }} />
                    <F l="Urutan" n={`cards[${c.id}][sort_order]`} t="number" v={c.sort_order} style={{ marginBottom: 0 }} />
                  </div>
                )) : (
                  <p style={{ color: 'var(--admin-muted)', fontSize: '0.88rem' }}>Belum ada kartu untuk tab ini.</p>
                )}
              </div>
              {list.length > 0 && (
                <div style={{ marginTop: 16, textAlign: 'right' }}>
                  <button type="submit" className="btn btn-primary btn-sm"><Ic n="floppy-disk" /> Simpan Kartu {srv.title}</button>
                </div>
              )}
            </Form>
          </div>
        );
      })}

      <Modal id="addServiceCardModal" title="Tambah Kartu Isi Layanan" h="services.add_card" submit="Simpan Kartu">
        <Row>
          <F l="Pilih Tab Layanan" n="service_id" id="modal_service_id" v={services[0]?.id} opts={srvOpts} />
          <F l="Urutan Tampil" n="sort_order" t="number" v={7} />
        </Row>
        <F l="Judul Kartu" n="title" ph="Contoh: Transaksi Otomatis 24 Jam" req />
        <F l="Deskripsi Penjelasan" n="description" rows={3} ph="Tuliskan detail layanan..." req />
      </Modal>
    </Shell>
  );
}
