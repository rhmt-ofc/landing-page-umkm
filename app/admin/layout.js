import { getSettings } from '../../lib/db';
import { img } from '../../lib/admin-lib';
import AdminClient from './_ui/AdminClient';

export async function generateMetadata() {
  const s = await getSettings().catch(() => ({}));
  return {
    title: { template: '%s - Panel Admin UMKM Digital', default: 'Admin Dashboard - Panel Admin UMKM Digital' },
    icons: { icon: img(s.site_favicon || 'assets/images/logo.svg') },
    robots: { index: false, follow: false },
  };
}

export default function AdminLayout({ children }) {
  return (
    <>
      <link rel="stylesheet" href="/assets/css/admin.css" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      {children}
      <AdminClient />
    </>
  );
}
