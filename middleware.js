import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret-change-me');

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  try {
    await jwtVerify(req.cookies.get('adm')?.value || '', key());
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }
}

export const config = { matcher: ['/admin/:path*'] };
