import { redirect } from 'next/navigation';
import { getAdmin } from '../../../lib/auth';
import { getSettings } from '../../../lib/db';
import { img } from '../../../lib/admin-lib';
import { loginAction } from '../../../lib/admin-actions';

export const metadata = { title: 'Login Administrator' };
const ERRS = {
  empty: 'Harap isi username dan password!',
  bad: 'Username atau Password salah!',
  rate: 'Terlalu banyak percobaan login gagal! Akun dikunci sementara selama 15 menit demi keamanan.',
};

export default async function Login({ searchParams }) {
  if (await getAdmin()) redirect('/admin');
  const s = await getSettings();
  const err = ERRS[searchParams?.e];
  return (
    <div className="login-body">
      <div className="login-card">
        <div className="login-logo">
          <img src={img(s.site_logo || 'assets/images/logo.svg')} alt="Logo" />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Panel Administrator</h2>
          <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: 4 }}>Kelola Semua Konten &amp; Tampilan Landing Page</p>
        </div>
        {err && <div className="alert alert-danger" style={{ fontSize: '0.85rem' }}><i className="fa-solid fa-triangle-exclamation"></i> {err}</div>}
        <form action={loginAction} method="POST" autoComplete="off">
          <div className="form-group">
            <label className="form-label"><i className="fa-solid fa-user"></i> Username</label>
            <input type="text" name="username" className="form-control" placeholder="Masukkan username" autoComplete="off" required autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label"><i className="fa-solid fa-lock"></i> Password</label>
            <input type="password" name="password" className="form-control" placeholder="Masukkan password" autoComplete="off" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 10, padding: 12 }}><i className="fa-solid fa-arrow-right-to-bracket"></i> Masuk ke Dashboard</button>
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <a href="/" style={{ color: '#06B6D4', fontSize: '0.85rem', textDecoration: 'none' }}>
              <i className="fa-solid fa-arrow-left"></i> Kembali ke Halaman Utama
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
