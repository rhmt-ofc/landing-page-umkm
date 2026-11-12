import { q } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Head } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola "Kenapa Harus Di Kami"' };

export default async function WhyUsPage({ searchParams }) {
  const items = await q('SELECT * FROM why_us ORDER BY sort_order ASC, id ASC');
  return (
    <Shell
      active="why_us"
      title='Kelola "Kenapa Harus Di Kami ?"'
      sub="Edit kartu keunggulan utama website (tampilan 3 kolom agar lega dan rapi)."
      sp={searchParams}
      actions={<TopBtns modal="addWhyModal" addLabel="Tambah Kartu" form="why-us-form" saveLabel="Simpan Semua Perubahan" />}
    >
      <Form id="why-us-form" h="why_us.update_all">
        <div className="admin-grid-3">
          {items.map((it) => (
            <div className="admin-card" key={it.id} style={{ marginBottom: 0 }}>
              <Head icon={it.icon} label={`KARTU #${it.id}`} page="why_us" id={it.id} msg="Hapus kartu ini?" />
              <Row>
                <F l="Icon FontAwesome" n={`items[${it.id}][icon]`} v={it.icon} req />
                <F l="Urutan" n={`items[${it.id}][sort_order]`} t="number" v={it.sort_order} />
              </Row>
              <F l="Judul Keunggulan" n={`items[${it.id}][title]`} v={it.title} req />
              <F l="Deskripsi Penjelasan" n={`items[${it.id}][description]`} rows={4} v={it.description} req style={{ marginBottom: 0 }} />
            </div>
          ))}
        </div>
      </Form>

      <Modal id="addWhyModal" title="Tambah Kartu Keunggulan Baru" h="why_us.add" submit="Tambahkan Kartu">
        <Row>
          <F l="Nama Icon FontAwesome" n="icon" ph="sliders, server, gamepad, shield-halved" v="shield-halved" req />
          <F l="Urutan Tampil" n="sort_order" t="number" v={items.length + 1} />
        </Row>
        <F l="Judul Keunggulan" n="title" ph="Contoh: Dukungan Teknis 24 Jam" req />
        <F l="Deskripsi Penjelasan" n="description" rows={4} ph="Tuliskan penjelasan lengkap..." req />
      </Modal>
    </Shell>
  );
}
