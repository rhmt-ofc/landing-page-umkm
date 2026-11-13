import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { q, getSettings } from '../../../lib/db';
import { getAdmin } from '../../../lib/auth';
import { getClientIp, checkRateLimit } from '../../../lib/rate-limit';

export async function POST(req) {
  try {
    const ip = getClientIp(req.headers);

    // 1. Rate Limit: Maksimal 3 request per 60 menit (3600 detik) per IP
    const rl = await checkRateLimit('api_reviews', ip, 3, 3600);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Terlalu banyak permintaan dari IP Anda. Silakan coba lagi dalam ${Math.ceil(rl.retryAfterSec / 60)} menit.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(rl.retryAfterSec) },
        }
      );
    }

    // 2. Authorization Check: Hanya Admin yang login ATAU jika fitur public review diizinkan di settings
    const [admin, s] = await Promise.all([getAdmin(), getSettings()]);
    if (!admin && s.reviews_allow_public !== '1') {
      return NextResponse.json(
        {
          ok: false,
          error: 'Penambahan testimoni dikelola secara terpusat melalui Panel Admin.',
        },
        { status: 403 }
      );
    }

    const body = await req.json();

    // 3. Honeypot Bot Trap
    if (body.website_hp) {
      return NextResponse.json({ ok: true, message: 'Ulasan diterima.' });
    }

    const clientName = String(body.client_name || '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 80);
    const storeName = String(body.store_name || '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 100);
    const category = ['Website', 'Poster Design', 'Character'].includes(body.category)
      ? body.category
      : 'Website';
    const rating = Math.min(5, Math.max(1, parseInt(body.rating, 10) || 5));
    const comment = String(body.comment || '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 600);

    if (!clientName || clientName.length < 2 || !comment || comment.length < 10) {
      return NextResponse.json(
        { ok: false, error: 'Nama (min 2 karakter) dan isi ulasan (min 10 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    // 4. Anti-Spam Link Filter
    if (/https?:\/\/|www\.|<script/i.test(comment)) {
      return NextResponse.json(
        { ok: false, error: 'Ulasan tidak boleh mengandung tautan (link) atau kode skrip.' },
        { status: 400 }
      );
    }

    const maxOrder = await q('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM reviews');
    const nextOrder = (maxOrder[0]?.m || 0) + 1;

    await q(
      'INSERT INTO reviews (client_name, store_name, category, rating, comment, avatar_image, is_verified, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [clientName, storeName || 'Klien UMKM Digital', category, rating, comment, '', admin ? 1 : 0, nextOrder]
    );

    revalidatePath('/');
    revalidatePath('/testimoni');
    return NextResponse.json({
      ok: true,
      message: 'Terima kasih! Ulasan berhasil disimpan.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Gagal memproses permintaan.' },
      { status: 500 }
    );
  }
}
