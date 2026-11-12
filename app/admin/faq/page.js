import { q } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Head } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Tanya Jawab (FAQ)' };

export default async function FaqPage({ searchParams }) {
  const faqs = await q('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC');
  return (
    <Shell
      active="faq"
      title="Kelola Tanya Jawab (FAQ)"
      sub="Edit pertanyaan dan jawaban seputar layanan (maksimal 4 kartu per baris agar lega dibaca)."
      sp={searchParams}
      actions={<TopBtns modal="addFaqModal" addLabel="Tambah FAQ" form="faq-form" saveLabel="Simpan Semua FAQ" />}
    >
      <Form id="faq-form" h="faq.update_all">
        <div className="admin-grid-4">
          {faqs.map((f) => (
            <div className="admin-card" key={f.id} style={{ marginBottom: 0 }}>
              <Head icon="circle-question" label={`FAQ #${f.id}`} page="faq" id={f.id} msg="Hapus pertanyaan ini?" />
              <F l="Pertanyaan" n={`faqs[${f.id}][question]`} v={f.question} req />
              <F l="Jawaban Penjelasan" n={`faqs[${f.id}][answer]`} v={f.answer} rows={4} req />
              <F l="Urutan Tampil (Sort)" n={`faqs[${f.id}][sort_order]`} t="number" v={f.sort_order} style={{ marginBottom: 0 }} />
            </div>
          ))}
        </div>
      </Form>

      <Modal id="addFaqModal" title="Tambah Pertanyaan FAQ Baru" h="faq.add" submit="Simpan FAQ">
        <Row>
          <F l="Pertanyaan" n="question" ph="Tuliskan pertanyaan pelanggan..." req style={{ flex: 3 }} />
          <F l="Urutan" n="sort_order" t="number" v={faqs.length + 1} />
        </Row>
        <F l="Jawaban Penjelasan" n="answer" rows={4} ph="Tuliskan jawaban informatif dan jelas..." req />
      </Modal>
    </Shell>
  );
}
