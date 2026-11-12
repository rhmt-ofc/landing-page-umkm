import { q, getSettings } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Paket Harga & Layanan' };

const CATS = [['website', 'Website'], ['resseler', 'Resseler'], ['ads-on', 'Ads On']];

export default async function PricingPage({ searchParams }) {
  const [s, plans] = await Promise.all([
    getSettings(),
    q('SELECT * FROM pricing_plans ORDER BY sort_order ASC, id ASC'),
  ]);
  const cols = s.pricing_columns || '4';

  return (
    <Shell
      active="pricing"
      title="Kelola Paket Harga & Layanan"
      sub="Filter berdasarkan kategori di atas, atur 3 atau 4 kartu per baris, dan tambah paket baru via pojok kanan atas."
      sp={searchParams}
      actions={<TopBtns modal="addPricingModal" addLabel="Tambah Paket Baru" form="pricing-form" saveLabel="Simpan Semua Paket" />}
    >
      <Form id="pricing-form" h="pricing.update_all">
        <div className="admin-card" style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div className="admin-filter-tabs" style={{ marginBottom: 0 }}>
            <button type="button" className="admin-tab-btn active" data-price-cat="all">Semua Paket ({plans.length})</button>
            <button type="button" className="admin-tab-btn" data-price-cat="website">Website</button>
            <button type="button" className="admin-tab-btn" data-price-cat="resseler">Resseler</button>
            <button type="button" className="admin-tab-btn" data-price-cat="ads-on">Ads On</button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <label className="form-label" style={{ margin: 0, whiteSpace: 'nowrap' }}>Jumlah Kartu / Baris di Landing:</label>
            <select name="pricing_columns" className="form-control" defaultValue={cols} style={{ width: 'auto', padding: '7px 14px' }}>
              <option value="4">4 Kartu per Baris (4 Kolom)</option>
              <option value="3">3 Kartu per Baris (3 Kolom)</option>
            </select>
          </div>
        </div>

        <div className="admin-grid-3">
          {plans.map((p) => {
            const pop = Number(p.is_popular) === 1;
            const bc = p.badge_color || '#2563EB';
            return (
              <div
                key={p.id}
                className="admin-card admin-price-item"
                data-price-item={p.category}
                style={{ marginBottom: 0, ...(pop ? { borderColor: '#2563EB' } : {}) }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <strong style={{ fontSize: '1rem', color: '#FFFFFF' }}>{p.name}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <label style={{ fontSize: '0.78rem', color: '#38BDF8', fontWeight: 700, cursor: 'pointer' }}>
                      <input type="checkbox" name={`plans[${p.id}][is_popular]`} value="1" defaultChecked={pop} /> Popular
                    </label>
                    <Del page="pricing" id={p.id} msg="Hapus paket ini?" />
                  </div>
                </div>

                <Row>
                  <F l="Nama Paket" n={`plans[${p.id}][name]`} v={p.name} req />
                  <F l="Kategori Tab" n={`plans[${p.id}][category]`} v={p.category} opts={CATS} />
                </Row>
                <F l="Sub-Judul Target Pengguna" n={`plans[${p.id}][tier_subtitle]`} v={p.tier_subtitle} />
                <Row>
                  <F l="Harga Coret (Diskon)" n={`plans[${p.id}][old_price]`} v={p.old_price} />
                  <F l="Harga Aktif" n={`plans[${p.id}][price]`} v={p.price} req />
                </Row>
                <Row>
                  <F l="Periode" n={`plans[${p.id}][period]`} v={p.period} req />
                  <F l="Badge Promo" n={`plans[${p.id}][badge_text]`} v={p.badge_text} />
                </Row>

                <div className="form-group">
                  <label className="form-label">Warna Badge</label>
                  <div className="color-picker-group">
                    <input type="color" className="color-swatch-input" data-sync={`badge_color_${p.id}`} defaultValue={bc} />
                    <input type="text" id={`badge_color_${p.id}`} name={`plans[${p.id}][badge_color]`} className="form-control" defaultValue={bc} />
                  </div>
                </div>

                <F l="Daftar Fitur (1 Poin per Baris)" n={`plans[${p.id}][features_list]`} rows={5} v={p.features_list} />
                <Row>
                  <F l="Teks Tombol" n={`plans[${p.id}][btn_text]`} v={p.btn_text} req />
                  <F l="Urutan" n={`plans[${p.id}][sort_order]`} t="number" v={p.sort_order} />
                </Row>
                <F l="Link Tujuan (WhatsApp)" n={`plans[${p.id}][btn_link]`} v={p.btn_link} req style={{ marginBottom: 0 }} />
              </div>
            );
          })}
        </div>
      </Form>

      <Modal id="addPricingModal" title="Tambah Paket Harga Baru" h="pricing.add" submit="Simpan Paket">
        <Row>
          <F l="Nama Paket" n="name" ph="Contoh: RESELLER PRO" req />
          <F l="Kategori Tab" n="category" v="website" opts={CATS} />
        </Row>
        <F l="Sub-Judul Paket" n="tier_subtitle" ph="Cocok untuk..." />
        <Row>
          <F l="Harga Coret (Opsional)" n="old_price" ph="Rp 3.000.000" />
          <F l="Harga Aktif" n="price" ph="Rp 2.000.000" req />
          <F l="Periode" n="period" v="/selamanya" req />
        </Row>
        <Row>
          <F l="Badge Atas (Opsional)" n="badge_text" ph="PALING POPULER" />
          <F l="Urutan" n="sort_order" t="number" v={plans.length + 1} />
        </Row>
        <F l="Daftar Fitur (1 per baris)" n="features_list" rows={4} ph={'Domain .com\nHosting SSD\nIntegrasi QRIS'} />
        <Row>
          <F l="Teks Tombol CTA" n="btn_text" v="Pilih Paket" req />
          <F l="Link Tujuan WhatsApp" n="btn_link" v="https://wa.me/6281234567890" req />
        </Row>
        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 700, color: '#38BDF8' }}>
            <input type="checkbox" name="is_popular" value="1" /> Sorot Paket Ini Sebagai Paling Populer
          </label>
        </div>
      </Modal>
    </Shell>
  );
}
