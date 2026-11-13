import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { put, del } from '@vercel/blob';
import { q, one } from './db';
import { getAdmin } from './auth';

export const t = (v, d = '') => (v == null ? d : String(v)).trim();
export const n = (v) => parseInt(v, 10) || 0;

export const BLOB_RE = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;
// Path DB lama relatif ("assets/..."/"uploads/..."), upload baru berupa URL penuh.
export const img = (p) => (!p ? '' : /^https?:\/\//i.test(p) || p.startsWith('/') ? p : '/' + p);

export async function mustAdmin() {
  const a = await getAdmin();
  if (!a) redirect('/admin/login');
  return a;
}

export async function setSetting(k, v) {
  await q('INSERT INTO settings (setting_key, setting_value) VALUES ($1,$2) ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value', [k, v]);
}

export async function reissueSession(u) {
  const k = new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret-change-me');
  const tok = await new SignJWT({ id: Number(u.id), name: u.name, username: u.username }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('7d').sign(k);
  cookies().set('adm', tok, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 604800 });
}

export function revalidatePublic() {
  revalidatePath('/');
  revalidatePath('/fitur');
  revalidatePath('/testimoni');
}

export function back(page, type, msg) {
  redirect(`/admin/${page}?f=${type}&m=${encodeURIComponent(msg)}`);
}

// Pengganti handle_image_upload() PHP: ekstensi sama, simpan ke Vercel Blob.
const EXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon' };
const MAX = 4 * 1024 * 1024;

// Return null (tidak ada file) | { url } | { error }
export async function upload(fd, field) {
  const f = fd.get(field);
  if (!f || typeof f === 'string' || !f.name || !f.size) return null;
  const ext = f.name.split('.').pop().toLowerCase();
  if (!EXT[ext]) return { error: 'Format gambar tidak didukung (jpg, jpeg, png, webp, svg, ico).' };
  if (f.size > MAX) return { error: 'Ukuran gambar maksimal 4 MB.' };
  if (ext === 'svg') {
    const svgText = await f.text();
    if (/<\s*script|javascript:|on\w+\s*=/i.test(svgText)) {
      return { error: 'File SVG ditolak karena mengandung script berbahaya (XSS Protection).' };
    }
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { error: 'Upload gambar belum aktif: BLOB_READ_WRITE_TOKEN belum dikonfigurasi di server ini.' };
  try {
    const b = await put(`uploads/img_${Date.now()}.${ext}`, f, { access: 'public', addRandomSuffix: true, contentType: EXT[ext] });
    return { url: b.url };
  } catch (e) {
    return { error: 'Upload gambar gagal, coba lagi.' };
  }
}

export async function delBlob(...urls) {
  const list = urls.filter((u) => u && BLOB_RE.test(u));
  if (!list.length) return;
  try { await del(list); } catch {}
}

export { q, one };
