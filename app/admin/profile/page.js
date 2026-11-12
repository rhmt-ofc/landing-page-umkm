import { one } from '../../../lib/db';
import { getAdmin } from '../../../lib/auth';
import { profileAction } from '../../../lib/admin-actions';
import Shell from '../_ui/Shell';
import { Card, Ic } from '../_ui/kit';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ubah Akun Admin' };

export default async function ProfilePage({ searchParams }) {
  const s = await getAdmin();
  const me = (s && (await one('SELECT * FROM admins WHERE id=$1', [Number(s.id) || 0]) || await one('SELECT * FROM admins WHERE username=$1', [s.username]))) || s || {};

  return (
    <Shell active="profile" title="Ubah Akun Admin" sub="Kelola nama profil, username login, dan ganti password administrator." sp={searchParams}>
      <Card icon="user-shield" title="Data Akun Login" sub="Perbarui profil administrator sistem." style={{ maxWidth: 680 }}>
        <form action={profileAction} method="POST" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Nama Lengkap / Panggilan</label>
            <input type="text" className="form-control" id="name" name="name" defaultValue={me.name ?? ''} required />
            <div className="form-help">Nama yang tampil di pojok kiri bawah sidebar panel admin.</div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="username">Username Login</label>
            <input type="text" className="form-control" id="username" name="username" defaultValue={me.username ?? ''} required autoComplete="username" />
            <div className="form-help">Gunakan username unik tanpa spasi untuk masuk ke halaman admin.</div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--admin-border)', margin: '8px 0' }} />

          <div style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '0.95rem' }}>
            <Ic n="key" style={{ marginRight: 8, color: 'var(--admin-primary)' }} /> Ganti Password (Opsional)
          </div>
          <div className="form-help" style={{ marginTop: -12 }}>Kosongkan form password jika tidak ingin mengubah kata sandi saat ini.</div>

          <div className="form-group">
            <label className="form-label" htmlFor="current_password">Password Saat Ini</label>
            <input type="password" className="form-control" id="current_password" name="current_password" autoComplete="current-password" placeholder="Masukkan password sekarang jika ingin ganti baru" />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new_password">Password Baru</label>
            <input type="password" className="form-control" id="new_password" name="new_password" autoComplete="new-password" placeholder="Minimal 6 karakter" />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm_password">Konfirmasi Password Baru</label>
            <input type="password" className="form-control" id="confirm_password" name="confirm_password" autoComplete="new-password" placeholder="Ulangi password baru" />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <button type="submit" className="btn btn-primary"><Ic n="floppy-disk" /> Simpan Perubahan Akun</button>
            <a href="/admin" className="btn btn-secondary">Kembali</a>
          </div>
        </form>
      </Card>
    </Shell>
  );
}
