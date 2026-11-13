import { getSettings } from '../../../lib/db';
import Shell from '../_ui/Shell';
import { Form, F, Row, Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kelola Banner CTA & Footer' };

export default async function FooterPage({ searchParams }) {
  const s = await getSettings();
  const waFallback = s.hero_btn_wa_link || 'https://wa.me/6281234567890';
  return (
    <Shell
      active="footer"
      title="Kelola Banner CTA & Footer"
      sub="Kustomisasi teks banner ajakan bertindak (CTA), deskripsi brand, link sosial media, dan teks hak cipta footer."
      sp={searchParams}
      actions={
        <>
          <a href="/" target="_blank" className="btn btn-secondary btn-sm"><Ic n="eye" /> Pratinjau Website</a>
          <button type="submit" form="footer-form" className="btn btn-primary btn-sm"><Ic n="floppy-disk" /> Simpan Perubahan</button>
        </>
      }
    >
      <Form id="footer-form" h="footer.save">
        <Card icon="bullhorn" title="Banner Ajakan Bertindak (CTA Banner)" sub="Banner konversi utama yang tampil sebelum footer di bagian bawah landing page.">
          <Row>
            <F l="Judul Besar Banner CTA" n="cta_title" v={s.cta_title ?? 'Siap Memulai Website Bisnis Anda?'} req style={{ flex: 2 }} />
          </Row>
          <F l="Deskripsi / Penjelasan Banner CTA" n="cta_subtitle" rows={3} v={s.cta_subtitle ?? 'Bergabunglah dengan 23+ pemilik toko yang sudah berjualan otomatis setiap hari. Konsultasi gratis, tanpa komitmen.'} req />
          <Row>
            <F l="Teks Tombol Utama (WhatsApp)" n="cta_btn_primary_text" v={s.cta_btn_primary_text ?? 'Hubungi Kami Sekarang'} req />
            <F l="Link Tujuan Tombol Utama" n="cta_btn_primary_link" v={s.cta_btn_primary_link ?? waFallback} req />
          </Row>
          <Row>
            <F l="Teks Tombol Kedua (Outline)" n="cta_btn_secondary_text" v={s.cta_btn_secondary_text ?? 'Pelajari Fiturnya'} />
            <F l="Link Tujuan Tombol Kedua" n="cta_btn_secondary_link" v={s.cta_btn_secondary_link ?? 'fitur.php'} />
          </Row>
        </Card>

        <Card icon="shoe-prints" title="Identitas Brand & Sosial Media Footer (Kolom 1)" sub="Atur judul di sebelah logo footer, deskripsi bio bisnis pada kolom 1, serta tautan sosial media.">
          <Row>
            <F
              l="Judul / Nama Brand di Sebelah Logo Footer"
              n="footer_brand_title"
              v={s.footer_brand_title ?? 'UMKM Digital'}
              ph="Contoh: UMKM Digital"
            />
            <F
              l="Tampilan Teks di Sebelah Logo Footer"
              n="footer_show_brand_title"
              v={s.footer_show_brand_title ?? '1'}
              opts={[
                ['1', 'Tampilkan Logo + Teks Judul Brand'],
                ['0', 'Hanya Tampilkan Gambar Logo Saja'],
              ]}
            />
          </Row>
          <F l="Deskripsi / Bio Brand (Kolom 1)" n="footer_bio" rows={3} v={s.footer_bio ?? s.footer_text ?? 'Penyedia solusi pembuatan website digital, topup game otomatis, desain poster, dan maskot visual dengan standar teknologi modern.'} />
          <Row>
            <F l=" Link WhatsApp Footer" n="footer_wa_link" v={s.footer_wa_link ?? waFallback}><i className="fa-brands fa-whatsapp" style={{ color: '#25D366' }}></i></F>
            <F l=" Link Instagram Footer" n="footer_instagram_link" v={s.footer_instagram_link ?? s.instagram_url ?? 'https://instagram.com'}><i className="fa-brands fa-instagram" style={{ color: '#E1306C' }}></i></F>
            <F l=" Link Telegram Footer" n="footer_telegram_link" v={s.footer_telegram_link ?? s.contact_telegram ?? 'https://t.me'}><i className="fa-brands fa-telegram" style={{ color: '#229ED9' }}></i></F>
          </Row>
          <Row>
            <F l="Judul Kolom 2 (Navigasi)" n="footer_col2_title" v={s.footer_col2_title ?? 'Navigasi'} />
            <F l="Judul Kolom 3 (Fitur Unggulan)" n="footer_col3_title" v={s.footer_col3_title ?? 'Fitur Unggulan'} />
            <F l="Judul Kolom 4 (Kontak & Bantuan)" n="footer_col4_title" v={s.footer_col4_title ?? 'Kontak & Bantuan'} />
          </Row>
        </Card>

        <Card icon="headset" title="Kontak Support & Hak Cipta (Kolom 4)" sub="Atur deskripsi tim support serta baris teks copyright paling bawah.">
          <F l="Teks Penjelasan Support Teknis (Kolom 4)" n="footer_col4_desc" rows={2} v={s.footer_col4_desc ?? 'Hubungi tim support teknis kami untuk tanya jawab atau demo platform live:'} />
          <Row>
            <F l="Teks Tombol Support" n="footer_col4_btn_text" v={s.footer_col4_btn_text ?? 'WhatsApp Support'} />
            <F l="Link Tombol Support" n="footer_col4_btn_link" v={s.footer_col4_btn_link ?? waFallback} />
          </Row>
          <F l="Teks Hak Cipta (Copyright Paling Bawah)" n="footer_copyright" v={s.footer_copyright ?? s.copyright_text ?? '2026 UMKM Digital. Hak Cipta Dilindungi.'} req />
        </Card>

        <div style={{ textAlign: 'right', marginTop: 24 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1rem' }}>
            <Ic n="floppy-disk" /> Simpan Pengaturan Footer &amp; CTA
          </button>
        </div>
      </Form>
    </Shell>
  );
}
