import { q, getSettings } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, TopBtns, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Alur Kerja (Cara Kerja)' };

export default async function WorkflowPage({ searchParams }) {
  const [s, steps] = await Promise.all([
    getSettings(),
    q('SELECT * FROM workflow_steps ORDER BY sort_order ASC, id ASC'),
  ]);

  return (
    <Shell
      active="workflow"
      title="Kelola Alur Kerja (Cara Kerja)"
      sub="Edit judul section dan 4 tahap alur timeline horizontal pengerjaan website toko."
      sp={searchParams}
      actions={<TopBtns form="workflow-form" saveLabel="Simpan Alur Kerja" />}
    >
      <Form id="workflow-form" h="workflow.save">
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title"><Ic n="heading" style={{ color: 'var(--admin-accent)' }} /> Judul &amp; Sub-Judul Section Cara Kerja</h2>
          </div>
          <Row>
            <F l="Judul Utama" n="workflow_title" v={s.workflow_title ?? 'Dari ngobrol sampai toko tayang, empat langkah'} req style={{ marginBottom: 0 }} />
            <F l="Sub-Judul Penjelasan" n="workflow_subtitle" v={s.workflow_subtitle ?? 'Kamu tidak perlu paham teknis - bagian rumitnya kami yang kerjakan.'} req style={{ marginBottom: 0 }} />
          </Row>
        </div>

        <div className="admin-grid-4">
          {steps.map((st) => (
            <div className="admin-card" key={st.id} style={{ marginBottom: 0 }}>
              <div className="admin-card-header" style={{ marginBottom: 14, paddingBottom: 10 }}>
                <span className="sidebar-badge" style={{ fontSize: '0.9rem', borderRadius: 6, padding: '4px 10px' }}>
                  LANGKAH {st.step_number}
                </span>
              </div>
              <Row>
                <F l="Angka Bulat" n={`steps[${st.id}][step_number]`} v={st.step_number} req />
                <F l="Urutan" n={`steps[${st.id}][sort_order]`} t="number" v={st.sort_order} />
              </Row>
              <F l="Judul Tahap" n={`steps[${st.id}][title]`} v={st.title} req />
              <F l="Penjelasan Tahap" n={`steps[${st.id}][description]`} rows={4} v={st.description} req style={{ marginBottom: 0 }} />
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'right', marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }}>
            <Ic n="floppy-disk" /> Simpan Alur Kerja
          </button>
        </div>
      </Form>
    </Shell>
  );
}
