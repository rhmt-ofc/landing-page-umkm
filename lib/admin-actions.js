'use server';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { login } from './auth';
import { q, one, t, n, mustAdmin, setSetting, back, upload, delBlob, revalidatePublic, reissueSession } from './admin-lib';
import { getClientIp, checkRateLimit, clearRateLimit } from './rate-limit';

const OK = 'success', ERR = 'danger';

// "faqs[12][question]" -> { 12: { question } }
function nested(fd, prefix) {
  const out = {};
  for (const [k, v] of fd.entries()) {
    const m = k.match(new RegExp('^' + prefix + '\\[(\\d+)\\]\\[(\\w+)\\]$'));
    if (m) (out[m[1]] ||= {})[m[2]] = v;
  }
  return out;
}
const val = (kind, v) => (kind === 'n' ? n(v) : kind === 'b' ? (v ? 1 : 0) : t(v));

async function insert(table, obj) {
  const ks = Object.keys(obj);
  await q(`INSERT INTO ${table} (${ks.join(',')}) VALUES (${ks.map((_, i) => '$' + (i + 1)).join(',')})`, ks.map((k) => obj[k]));
}
async function update(table, id, obj) {
  const ks = Object.keys(obj);
  await q(`UPDATE ${table} SET ${ks.map((k, i) => `${k}=$${i + 1}`).join(',')} WHERE id=$${ks.length + 1}`, [...ks.map((k) => obj[k]), id]);
}
// UPDATE massal: cols = [[kolom, 't'|'n'|'b'], ...]
async function bulk(table, fd, prefix, cols) {
  for (const [id, d] of Object.entries(nested(fd, prefix))) {
    await update(table, n(id), Object.fromEntries(cols.map(([c, k]) => [c, val(k, d[c])])));
  }
}
const pick = (fd, defs) => Object.fromEntries(defs.map(([c, k, def]) => [c, val(k, fd.get(c) ?? def ?? '')]));
const setMany = async (fd, keys) => { for (const k of keys) if (fd.has(k)) await setSetting(k, t(fd.get(k))); };

const featCols = [['category', 't'], ['icon', 't'], ['title', 't'], ['description', 't'], ['sort_order', 'n']];

const H = {
  'hero.update_hero': async (fd) => {
    await update('hero_section', 1, pick(fd, ['badge_text', 'title', 'subtitle', 'btn_primary_text', 'btn_primary_link', 'btn_secondary_text', 'btn_secondary_link'].map((c) => [c, 't'])));
    await bulk('hero_slides', fd, 'slides', [['url_label', 't'], ['caption', 't'], ['sort_order', 'n']]);
    return [OK, 'Konten Hero & konfigurasi slide berhasil disimpan!'];
  },
  'hero.add_slide': async (fd) => {
    const d = await upload(fd, 'desktop_image_file'), m = await upload(fd, 'mobile_image_file');
    const err = d?.error || m?.error;
    if (err) return [ERR, err];
    if (!d) return [ERR, 'Harap upload gambar tampilan Desktop terlebih dahulu.'];
    await insert('hero_slides', { desktop_image: d.url, mobile_image: m?.url || d.url, url_label: t(fd.get('url_label'), 'toko-anda.com'), caption: t(fd.get('caption')), sort_order: n(fd.get('sort_order')) });
    return [OK, 'Slide Hero baru berhasil ditambahkan ke auto-slider!'];
  },

  'services.update_services': async (fd) => {
    await bulk('services', fd, 'services', [['step_number', 't'], ['title', 't'], ['description', 't'], ['sort_order', 'n']]);
    return [OK, '3 Tab Layanan Utama berhasil diperbarui!'];
  },
  'services.add_card': async (fd) => {
    const title = t(fd.get('title'));
    if (title) {
      await insert('service_cards', { service_id: n(fd.get('service_id')), icon: 'check', title, description: t(fd.get('description')), sort_order: n(fd.get('sort_order')) });
      return [OK, 'Kartu layanan baru berhasil ditambahkan!'];
    }
  },
  'services.update_cards': async (fd) => {
    const c = nested(fd, 'cards');
    if (Object.keys(c).length) {
      await bulk('service_cards', fd, 'cards', [['title', 't'], ['description', 't'], ['sort_order', 'n']]);
      return [OK, 'Daftar kartu layanan berhasil diperbarui!'];
    }
  },

  'portfolio.add': async (fd) => {
    const im = await upload(fd, 'image_file'), lg = await upload(fd, 'logo_file');
    if (im?.error || lg?.error) return [ERR, im?.error || lg?.error];
    const o = pick(fd, [['title', 't'], ['category', 't', 'Website'], ['description', 't'], ['tags', 't'], ['demo_url', 't', '#'], ['action_type', 't', 'modal'], ['sort_order', 'n']]);
    if (!o.title) return;
    await insert('portfolio', { ...o, image: im?.url || 'assets/images/portfolio-1.svg', logo_image: lg?.url || '' });
    return [OK, 'Item portofolio baru berhasil ditambahkan!'];
  },
  'portfolio.edit': async (fd) => {
    const id = n(fd.get('id'));
    const o = pick(fd, [['title', 't'], ['category', 't', 'Website'], ['description', 't'], ['tags', 't'], ['demo_url', 't', '#'], ['action_type', 't', 'modal'], ['sort_order', 'n']]);
    if (!id || !o.title) return;
    const im = await upload(fd, 'image_file'), lg = await upload(fd, 'logo_file');
    if (im?.error || lg?.error) return [ERR, im?.error || lg?.error];
    const old = await one('SELECT image, logo_image FROM portfolio WHERE id=$1', [id]);
    if (im) o.image = im.url;
    if (lg) o.logo_image = lg.url;
    await update('portfolio', id, o);
    await delBlob(im && old?.image, lg && old?.logo_image);
    return [OK, 'Portofolio berhasil diperbarui!'];
  },

  'showcase.update_all': async (fd) => {
    const tabs = nested(fd, 'tabs');
    const ups = {};
    for (const id of Object.keys(tabs)) {
      const u = await upload(fd, 'tab_image_' + id);
      if (u?.error) return [ERR, u.error];
      if (u) ups[id] = u.url;
    }
    await setSetting('showcase_enabled', fd.has('showcase_enabled') ? '1' : '0');
    await setSetting('showcase_title', t(fd.get('showcase_title')));
    await setSetting('showcase_subtitle', t(fd.get('showcase_subtitle')));
    for (const [id, d] of Object.entries(tabs)) {
      const o = { tab_label: t(d.tab_label), address_url: t(d.address_url), caption: t(d.caption), sort_order: n(d.sort_order) };
      let old;
      if (ups[id]) { old = await one('SELECT image FROM showcase_tabs WHERE id=$1', [n(id)]); o.image = ups[id]; }
      await update('showcase_tabs', n(id), o);
      await delBlob(old?.image);
    }
    return [OK, 'Pengaturan Showcase & seluruh tab berhasil disimpan!'];
  },
  'showcase.add_tab': async (fd) => {
    const u = await upload(fd, 'image_file');
    if (u?.error) return [ERR, u.error];
    const o = pick(fd, [['tab_label', 't'], ['address_url', 't', 'toko-anda.com'], ['caption', 't'], ['sort_order', 'n']]);
    if (!o.tab_label) return;
    await insert('showcase_tabs', { ...o, image: u?.url || 'assets/images/showcase-customable.svg' });
    return [OK, 'Tab Showcase baru berhasil ditambahkan!'];
  },

  'features.add': async (fd) => {
    const s = await tabNames();
    const o = pick(fd, [['category', 't', s[0]], ['icon', 't', 'check'], ['title', 't'], ['description', 't'], ['sort_order', 'n']]);
    if (o.title) { await insert('feature_highlights', o); return [OK, 'Fitur baru berhasil ditambahkan!']; }
  },
  'features.update_all': async (fd) => {
    await setMany(fd, ['features_tab_1', 'features_tab_2', 'features_tab_3']);
    await bulk('feature_highlights', fd, 'features', featCols);
    return [OK, 'Semua fitur & nama kategori tab berhasil diperbarui!'];
  },

  'feature_directory.add': async (fd) => {
    const o = pick(fd, [['category_code', 't', 'transaksi'], ['category_name', 't', 'Transaksi & Otomasi'], ['title', 't'], ['description', 't'], ['icon', 't', 'circle-check'], ['sort_order', 'n']]);
    if (o.title) { await insert('expanded_features', o); return [OK, 'Fitur direktori baru berhasil ditambahkan!']; }
  },
  'feature_directory.update_all': async (fd) => {
    if (Object.keys(nested(fd, 'items')).length) {
      await bulk('expanded_features', fd, 'items', [['category_code', 't'], ['category_name', 't'], ['title', 't'], ['description', 't'], ['icon', 't'], ['sort_order', 'n']]);
      return [OK, 'Semua fitur direktori berhasil diperbarui!'];
    }
  },

  'partners.update_title': async (fd) => {
    await setSetting('partners_title', t(fd.get('partners_title'), 'TERINTEGRASI DENGAN SUPPLIER TERNAMA'));
    return [OK, 'Judul section supplier berhasil diperbarui!'];
  },
  'partners.add': async (fd) => {
    const u = await upload(fd, 'logo_file');
    if (u?.error) return [ERR, u.error];
    const o = pick(fd, [['name', 't'], ['display_mode', 't', 'logo_text'], ['sort_order', 'n']]);
    if (!o.name) return;
    await insert('partners', { name: o.name, logo_type: 'image', display_mode: o.display_mode, logo_image: u?.url || '', sort_order: o.sort_order });
    return [OK, 'Partner baru berhasil ditambahkan!'];
  },
  'partners.edit': async (fd) => {
    const id = n(fd.get('id'));
    const o = pick(fd, [['name', 't'], ['display_mode', 't', 'logo_text'], ['sort_order', 'n']]);
    if (!id || !o.name) return;
    const u = await upload(fd, 'logo_file');
    if (u?.error) return [ERR, u.error];
    let old;
    if (u) { old = await one('SELECT logo_image FROM partners WHERE id=$1', [id]); o.logo_image = u.url; }
    await update('partners', id, o);
    await delBlob(old?.logo_image);
    return [OK, 'Partner berhasil diperbarui!'];
  },

  'why_us.add': async (fd) => {
    const o = pick(fd, [['icon', 't', 'star'], ['title', 't'], ['description', 't'], ['sort_order', 'n']]);
    if (o.title) { await insert('why_us', o); return [OK, 'Kartu keunggulan baru berhasil ditambahkan!']; }
  },
  'why_us.update_all': async (fd) => {
    if (Object.keys(nested(fd, 'items')).length) {
      await bulk('why_us', fd, 'items', [['icon', 't'], ['title', 't'], ['description', 't'], ['sort_order', 'n']]);
      return [OK, 'Semua kartu "Kenapa Harus Di Kami" berhasil diperbarui!'];
    }
  },

  'pricing.add': async (fd) => {
    const o = pick(fd, [['category', 't', 'website'], ['name', 't'], ['tier_subtitle', 't'], ['old_price', 't'], ['price', 't'], ['period', 't', '/selamanya'], ['badge_text', 't'], ['badge_color', 't', '#2563EB'], ['is_popular', 'b'], ['features_list', 't'], ['btn_text', 't', 'Pilih Paket'], ['btn_link', 't', '#'], ['sort_order', 'n']]);
    if (o.name && o.price) { await insert('pricing_plans', o); return [OK, 'Paket harga baru berhasil ditambahkan!']; }
  },
  'pricing.update_all': async (fd) => {
    if (fd.has('pricing_columns')) await setSetting('pricing_columns', fd.get('pricing_columns') === '3' ? '3' : '4');
    await bulk('pricing_plans', fd, 'plans', [['category', 't'], ['name', 't'], ['tier_subtitle', 't'], ['old_price', 't'], ['price', 't'], ['period', 't'], ['badge_text', 't'], ['badge_color', 't'], ['is_popular', 'b'], ['features_list', 't'], ['btn_text', 't'], ['btn_link', 't'], ['sort_order', 'n']]);
    return [OK, 'Semua paket harga & pengaturan kolom berhasil diperbarui!'];
  },

  'workflow.save': async (fd) => {
    await setMany(fd, ['workflow_title', 'workflow_subtitle']);
    await bulk('workflow_steps', fd, 'steps', [['step_number', 't'], ['title', 't'], ['description', 't'], ['sort_order', 'n']]);
    return [OK, 'Alur kerja & judul berhasil disimpan!'];
  },

  'faq.add': async (fd) => {
    const o = pick(fd, [['question', 't'], ['answer', 't'], ['sort_order', 'n']]);
    if (o.question && o.answer) { await insert('faqs', o); return [OK, 'Pertanyaan FAQ baru berhasil ditambahkan!']; }
  },
  'faq.update_all': async (fd) => {
    if (Object.keys(nested(fd, 'faqs')).length) {
      await bulk('faqs', fd, 'faqs', [['question', 't'], ['answer', 't'], ['sort_order', 'n']]);
      return [OK, 'Semua FAQ berhasil diperbarui!'];
    }
  },

  'reviews.settings': async (fd) => {
    await setSetting('reviews_enabled', fd.has('reviews_enabled') ? '1' : '0');
    await setMany(fd, ['reviews_tag', 'reviews_title', 'reviews_subtitle']);
    return [OK, 'Pengaturan section Ulasan Pelanggan berhasil disimpan!'];
  },
  'reviews.add': async (fd) => {
    const u = await upload(fd, 'avatar_file');
    if (u?.error) return [ERR, u.error];
    const o = pick(fd, [['client_name', 't'], ['store_name', 't'], ['category', 't', 'Website'], ['rating', 'n', 5], ['comment', 't'], ['is_verified', 'n', 1], ['sort_order', 'n', 1]]);
    if (!o.client_name || !o.comment) return [ERR, 'Nama pelanggan dan isi ulasan wajib diisi.'];
    o.rating = Math.min(5, Math.max(1, o.rating || 5));
    await insert('reviews', { ...o, avatar_image: u?.url || '' });
    return [OK, 'Ulasan pelanggan baru berhasil ditambahkan!'];
  },
  'reviews.edit': async (fd) => {
    const id = n(fd.get('id'));
    const o = pick(fd, [['client_name', 't'], ['store_name', 't'], ['category', 't', 'Website'], ['rating', 'n', 5], ['comment', 't'], ['is_verified', 'n', 1], ['sort_order', 'n', 1]]);
    if (!id || !o.client_name || !o.comment) return [ERR, 'Data ulasan belum lengkap.'];
    o.rating = Math.min(5, Math.max(1, o.rating || 5));
    const u = await upload(fd, 'avatar_file');
    if (u?.error) return [ERR, u.error];
    let old;
    if (u) {
      old = await one('SELECT avatar_image FROM reviews WHERE id=$1', [id]);
      o.avatar_image = u.url;
    }
    await update('reviews', id, o);
    await delBlob(old?.avatar_image);
    return [OK, 'Ulasan pelanggan berhasil diperbarui!'];
  },

  'footer.save': async (fd) => {
    await setMany(fd, ['cta_badge_text', 'cta_title', 'cta_subtitle', 'cta_btn_primary_text', 'cta_btn_primary_link', 'cta_btn_secondary_text', 'cta_btn_secondary_link', 'footer_brand_title', 'footer_show_brand_title', 'footer_bio', 'footer_wa_link', 'footer_instagram_link', 'footer_telegram_link', 'footer_col2_title', 'footer_col3_title', 'footer_col4_title', 'footer_col4_desc', 'footer_col4_btn_text', 'footer_col4_btn_link', 'footer_copyright']);
    return [OK, 'Pengaturan Banner CTA & Footer berhasil disimpan!'];
  },
  'settings.save': async (fd) => {
    const lg = await upload(fd, 'site_logo_file'), fv = await upload(fd, 'site_favicon_file');
    if (lg?.error || fv?.error) return [ERR, lg?.error || fv?.error];
    await setMany(fd, ['site_title', 'site_tagline', 'primary_color', 'accent_color', 'bg_dark', 'bg_card', 'border_color', 'text_primary', 'text_secondary', 'contact_whatsapp', 'contact_email', 'contact_telegram', 'instagram_url', 'nav_cta_text', 'nav_cta_link', 'footer_text', 'copyright_text']);
    for (const [u, k] of [[lg, 'site_logo'], [fv, 'site_favicon']]) {
      if (!u) continue;
      const old = await one('SELECT setting_value v FROM settings WHERE setting_key=$1', [k]);
      await setSetting(k, u.url);
      await delBlob(old?.v);
    }
    return [OK, 'Pengaturan warna, logo, dan identitas berhasil disimpan!'];
  },
};

async function tabNames() {
  const r = await q("SELECT setting_key k, setting_value v FROM settings WHERE setting_key LIKE 'features_tab_%'");
  const m = Object.fromEntries(r.map((x) => [x.k, x.v]));
  return [m.features_tab_1 || 'Website', m.features_tab_2 || 'Poster Design', m.features_tab_3 || 'Character'];
}

export async function save(fd) {
  await mustAdmin();
  const key = String(fd.get('_h') || '');
  const fn = H[key];
  if (!fn) redirect('/admin');
  const page = key.split('.')[0];
  const res = await fn(fd);
  revalidatePublic();
  if (res) back(page, res[0], res[1]);
  redirect('/admin/' + page);
}

// page -> [tabel, pesan, kolom gambar (hapus blob lama)]
const DEL = {
  hero: ['hero_slides', 'Slide Hero berhasil dihapus!', ['desktop_image', 'mobile_image']],
  services: ['service_cards', 'Kartu layanan berhasil dihapus!', []],
  portfolio: ['portfolio', 'Portofolio berhasil dihapus!', ['image', 'logo_image']],
  showcase: ['showcase_tabs', 'Tab Showcase berhasil dihapus!', ['image']],
  features: ['feature_highlights', 'Fitur berhasil dihapus!', []],
  feature_directory: ['expanded_features', 'Fitur berhasil dihapus!', []],
  partners: ['partners', 'Partner berhasil dihapus!', ['logo_image']],
  why_us: ['why_us', 'Kartu berhasil dihapus!', []],
  pricing: ['pricing_plans', 'Paket berhasil dihapus!', []],
  faq: ['faqs', 'FAQ berhasil dihapus!', []],
  reviews: ['reviews', 'Ulasan pelanggan berhasil dihapus!', ['avatar_image']],
};

export async function remove(fd) {
  await mustAdmin();
  const [page, id] = String(fd.get('del') || '').split(':');
  const d = DEL[page];
  if (!d) redirect('/admin');
  const row = d[2].length ? await one(`SELECT ${d[2].join(',')} FROM ${d[0]} WHERE id=$1`, [n(id)]) : null;
  await q(`DELETE FROM ${d[0]} WHERE id=$1`, [n(id)]);
  if (row) await delBlob(...new Set(Object.values(row)));
  revalidatePublic();
  back(page, OK, d[1]);
}

export async function loginAction(fd) {
  const u = t(fd.get('username')), p = String(fd.get('password') || '');
  if (!u || !p) redirect('/admin/login?e=empty');
  const ip = getClientIp();
  const rl = await checkRateLimit('admin_login', ip, 5, 900);
  if (!rl.allowed) redirect('/admin/login?e=rate');
  if (!(await login(u, p))) redirect('/admin/login?e=bad');
  await clearRateLimit('admin_login', ip);
  redirect('/admin');
}

export async function profileAction(fd) {
  const s = await mustAdmin();
  const name = t(fd.get('name')), username = t(fd.get('username'));
  const cur = String(fd.get('current_password') || ''), np = String(fd.get('new_password') || ''), cp = String(fd.get('confirm_password') || '');
  const fail = (m) => back('profile', ERR, m);
  let me = await one('SELECT * FROM admins WHERE id=$1', [n(s.id)]) || await one('SELECT * FROM admins WHERE username=$1', [s.username]);
  if (!me) fail('Akun admin tidak ditemukan.');
  if (!name || !username) fail('Nama dan username tidak boleh kosong.');
  if (await one('SELECT id FROM admins WHERE username=$1 AND id<>$2', [username, me.id])) fail('Username sudah digunakan oleh akun lain.');
  let msg = 'Profil admin berhasil diperbarui!';
  if (np) {
    if (!cur) fail('Masukkan password saat ini untuk konfirmasi perubahan password.');
    if (!(await bcrypt.compare(cur, me.password))) fail('Password saat ini salah.');
    if (np.length < 6) fail('Password baru minimal 6 karakter.');
    if (np !== cp) fail('Konfirmasi password baru tidak cocok.');
    await q('UPDATE admins SET name=$1, username=$2, password=$3 WHERE id=$4', [name, username, await bcrypt.hash(np, 10), me.id]);
    msg = 'Profil dan password berhasil diperbarui!';
  } else {
    await q('UPDATE admins SET name=$1, username=$2 WHERE id=$3', [name, username, me.id]);
  }
  await reissueSession({ id: me.id, name, username });
  back('profile', OK, msg);
}
