import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { q } from '../../../lib/db';

export async function POST(req) {
  try {
    const body = await req.json();
    const clientName = String(body.client_name || '').trim().slice(0, 80);
    const storeName = String(body.store_name || '').trim().slice(0, 100);
    const category = ['Website', 'Poster Design', 'Character'].includes(body.category)
      ? body.category
      : 'Website';
    const rating = Math.min(5, Math.max(1, parseInt(body.rating, 10) || 5));
    const comment = String(body.comment || '').trim().slice(0, 600);

    if (!clientName || !comment) {
      return NextResponse.json(
        { ok: false, error: 'Nama dan isi ulasan wajib diisi.' },
        { status: 400 }
      );
    }

    const maxOrder = await q('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM reviews');
    const nextOrder = (maxOrder[0]?.m || 0) + 1;

    await q(
      'INSERT INTO reviews (client_name, store_name, category, rating, comment, avatar_image, is_verified, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [clientName, storeName || 'Klien UMKM Digital', category, rating, comment, '', 1, nextOrder]
    );

    revalidatePath('/');
    return NextResponse.json({
      ok: true,
      message: 'Terima kasih! Ulasan Anda berhasil dikirim dan ditampilkan.',
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: 'Gagal menyimpan ulasan, silakan coba lagi.' },
      { status: 500 }
    );
  }
}
