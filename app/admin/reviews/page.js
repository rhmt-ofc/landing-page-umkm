import { q, getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import { remove } from '../../../lib/admin-actions';
import Shell from '../_ui/Shell';
import { Form, F, Row, Modal, TopBtns, Del, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Ulasan & Testimoni Klien' };

const CATS = [
  ['Website', 'Website Top Up / Toko Digital'],
  ['Poster Design', 'Poster Design & Branding'],
  ['Character', 'Character & Maskot 3D'],
];

const RATINGS = [
  ['5', '5 Bintang (Sangat Puas)'],
  ['4', '4 Bintang (Puas)'],
  ['3', '3 Bintang (Cukup)'],
  ['2', '2 Bintang (Kurang)'],
  ['1', '1 Bintang (Buruk)'],
];

const VERIFIED_OPTS = [
  ['1', 'Terverifikasi (Tampilkan Badge Klien Resmi)'],
  ['0', 'Reguler (Tanpa Badge)'],
];

export default async function ReviewsAdminPage({ searchParams }) {
  const [s, reviews] = await Promise.all([
    getSettings(),
    q('SELECT * FROM reviews ORDER BY sort_order ASC, id DESC').catch(() => []),
  ]);

  const enabled = (s.reviews_enabled ?? '1') === '1';

  return (
    <Shell
      active="reviews"
      title="Kelola Ulasan & Testimoni Klien"
      sub="Tambah, edit, atau hapus ulasan pelanggan dan atur tampilan section testimoni di halaman utama."
      sp={searchParams}
      actions={
        <TopBtns
          modal="addReviewModal"
          addLabel="Tambah Ulasan"
          form="reviews-settings-form"
          saveLabel="Simpan Pengaturan"
        />
      }
    >
      <Form id="reviews-settings-form" h="reviews.settings">
        <Card
          icon="sliders"
          title="Pengaturan Header & Visibilitas Section Ulasan"
          sub="Atur judul, subjudul, serta aktifkan atau sembunyikan section ulasan di halaman depan."
        >
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700, color: '#FFFFFF' }}>
              <input
                type="checkbox"
                name="reviews_enabled"
                value="1"
                defaultChecked={enabled}
                style={{ width: 18, height: 18, accentColor: 'var(--admin-primary)' }}
              />
              Tampilkan Section Ulasan Klien di Landing Page
            </label>
          </div>
          <Row>
            <F
              l="Label Tag Kecil (Di Atas Judul)"
              n="reviews_tag"
              v={s.reviews_tag ?? 'ULASAN & TESTIMONI KLIEN'}
              req
            />
            <F
              l="Judul Utama Section Ulasan"
              n="reviews_title"
              v={s.reviews_title ?? 'Dipercaya oleh Puluhan Pemilik Toko Digital & Reseller'}
              req
            />
          </Row>
          <F
            l="Subjudul Penjelasan"
            n="reviews_subtitle"
            v={
              s.reviews_subtitle ??
              'Pengalaman nyata dari para founder bisnis top up game, voucher digital, dan UMKM yang telah menggunakan layanan kami.'
            }
            rows={2}
            style={{ marginBottom: 0 }}
          />
        </Card>
      </Form>

      <Card
        icon="comments"
        title="Daftar Ulasan & Testimoni Aktif"
        sub={`Total ${reviews.length} ulasan pelanggan ditampilkan pada landing page.`}
      >
        <form action={remove}>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th width="65">Urutan</th>
                  <th width="230">Pelanggan &amp; Toko</th>
                  <th width="130">Kategori</th>
                  <th width="135">Rating</th>
                  <th>Isi Ulasan / Testimoni</th>
                  <th width="125">Status</th>
                  <th width="120">Kelola</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => {
                  const stars = Math.min(5, Math.max(1, Number(r.rating) || 5));
                  const verified = Number(r.is_verified ?? 1) === 1;
                  const initials = String(r.client_name || 'K')
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() || '')
                    .join('');
                  return (
                    <tr key={r.id}>
                      <td>
                        <strong>#{r.sort_order}</strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {r.avatar_image ? (
                            <img
                              src={img(r.avatar_image)}
                              alt={r.client_name}
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1px solid var(--admin-border)',
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                background: 'rgba(37, 99, 235, 0.2)',
                                border: '1px solid rgba(59, 130, 246, 0.4)',
                                color: '#60A5FA',
                                fontWeight: 800,
                                fontSize: '0.82rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>
                          )}
                          <div>
                            <strong style={{ color: '#FFFFFF', fontSize: '0.94rem', display: 'block' }}>
                              {r.client_name}
                            </strong>
                            <span style={{ fontSize: '0.78rem', color: 'var(--admin-muted)' }}>
                              {r.store_name || 'Klien UMKM Digital'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="sidebar-badge" style={{ borderRadius: 6, padding: '4px 10px' }}>
                          {r.category || 'Website'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#FBBF24', fontSize: '0.85rem' }}>
                          {Array.from({ length: stars }).map((_, i) => (
                            <Ic key={i} n="star" />
                          ))}
                          <span style={{ color: '#94A3B8', fontWeight: 700, marginLeft: 5, fontSize: '0.78rem' }}>
                            ({stars}.0)
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.5, maxWidth: 420 }}>
                          &ldquo;{r.comment}&rdquo;
                        </div>
                      </td>
                      <td>
                        {verified ? (
                          <span style={{ color: '#34D399', fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <Ic n="circle-check" /> Terverifikasi
                          </span>
                        ) : (
                          <span style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600 }}>Reguler</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            data-open="editReviewModal"
                            data-fill={JSON.stringify({
                              id: r.id,
                              client_name: r.client_name,
                              store_name: r.store_name,
                              category: r.category || 'Website',
                              rating: String(stars),
                              comment: r.comment,
                              is_verified: String(verified ? 1 : 0),
                              sort_order: r.sort_order,
                            })}
                          >
                            <Ic n="pen" />
                          </button>
                          <Del page="reviews" id={r.id} msg="Hapus ulasan pelanggan ini?" />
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

      <Modal id="addReviewModal" title="Tambah Ulasan Pelanggan Baru" h="reviews.add" upload submit="Simpan Ulasan">
        <Row>
          <F l="Nama Pelanggan / Founder" n="client_name" ph="Contoh: Rizky Pratama" req />
          <F l="Nama Toko / Jabatan" n="store_name" ph="Contoh: Owner Lukifays Store" req />
        </Row>
        <Row>
          <F l="Kategori Layanan" n="category" v="Website" opts={CATS} req />
          <F l="Rating Bintang" n="rating" v="5" opts={RATINGS} req />
        </Row>
        <Row>
          <F l="Status Badge Verifikasi" n="is_verified" v="1" opts={VERIFIED_OPTS} />
          <F l="Urutan Tampil" n="sort_order" t="number" v={reviews.length + 1} />
        </Row>
        <div className="form-group">
          <label className="form-label">Upload Foto Profil / Logo Toko (Opsional, 1:1)</label>
          <input type="file" name="avatar_file" className="form-control" accept="image/*" />
          <div className="form-help">Jika dikosongkan, sistem otomatis membuat avatar inisial nama pelanggan yang rapi.</div>
        </div>
        <F
          l="Isi Ulasan / Testimoni Pelanggan"
          n="comment"
          rows={4}
          ph="Tuliskan pengalaman pelanggan menggunakan layanan website / desain..."
          req
        />
      </Modal>

      <Modal
        id="editReviewModal"
        title="Edit Ulasan Pelanggan"
        icon="pen-to-square"
        h="reviews.edit"
        upload
        submit="Simpan Perubahan"
        submitIcon="floppy-disk"
      >
        <input type="hidden" name="id" />
        <Row>
          <F l="Nama Pelanggan / Founder" n="client_name" req />
          <F l="Nama Toko / Jabatan" n="store_name" req />
        </Row>
        <Row>
          <F l="Kategori Layanan" n="category" v="Website" opts={CATS} />
          <F l="Rating Bintang" n="rating" v="5" opts={RATINGS} />
        </Row>
        <Row>
          <F l="Status Badge Verifikasi" n="is_verified" v="1" opts={VERIFIED_OPTS} />
          <F l="Urutan Tampil" n="sort_order" t="number" />
        </Row>
        <div className="form-group">
          <label className="form-label">Ganti Foto Profil / Logo Toko (Opsional)</label>
          <input type="file" name="avatar_file" className="form-control" accept="image/*" />
          <div className="form-help">Biarkan kosong jika tidak ingin mengganti foto/avatar saat ini.</div>
        </div>
        <F l="Isi Ulasan / Testimoni Pelanggan" n="comment" rows={4} req />
      </Modal>
    </Shell>
  );
}
