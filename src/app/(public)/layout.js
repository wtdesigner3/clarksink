import Script from 'next/script';
import { getPublicShellData } from '@/lib/publicData';
import { CartProvider } from '@/context/CartContext';
import PublicHeader from '@/components/public/PublicHeader';
import PublicFooter from '@/components/public/PublicFooter';
import './responsive-fixes.css';

export default async function PublicLayout({ children }) {
  const { settings, categories, quickLinks } = await getPublicShellData();

  return (
    <CartProvider>
      <link rel="stylesheet" href="/assets/css/vendor/ecicons.min.css" />
      <link rel="stylesheet" href="/assets/css/plugins/bootstrap.css" />
      <link rel="stylesheet" href="/assets/css/style.css" />
      <link rel="stylesheet" href="/assets/css/demo3.css" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/plugins/swiper-bundle.min.css" />

      <div className="public-site-wrapper">
        <PublicHeader settings={settings} categories={categories} />
        <main>{children}</main>
        <PublicFooter settings={settings} quickLinks={quickLinks} />
      </div>
      <Script src="/assets/js/mapdata.js" strategy="lazyOnload" />
      <Script src="/assets/js/countrymap.js" strategy="lazyOnload" />
    </CartProvider>
  );
}
