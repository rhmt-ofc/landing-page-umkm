import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { one } from './db';
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret-change-me');
export async function login(username, password) {
  const u = await one('SELECT * FROM admins WHERE username=$1', [username]);
  if (!u || !(await bcrypt.compare(password, u.password))) return false;
  const t = await new SignJWT({ id: Number(u.id), name: u.name, username: u.username }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('7d').sign(key());
  cookies().set('adm', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 604800 });
  return true;
}
export async function getAdmin() { try { const { payload } = await jwtVerify(cookies().get('adm')?.value || '', key()); return payload; } catch { return null; } }
export function logout() { cookies().set('adm', '', { path: '/', maxAge: 0 }); }
