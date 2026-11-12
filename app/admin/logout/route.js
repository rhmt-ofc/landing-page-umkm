import { NextResponse } from 'next/server';
import { logout } from '../../../lib/auth';

export async function GET(req) {
  logout();
  return NextResponse.redirect(new URL('/admin/login', req.url));
}
