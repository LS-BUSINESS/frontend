import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import Providers from '@/components/providers/Providers';
import { DEFAULT_SHOP_NAME } from '@/lib/config';
import { fetchShopInfo, getPublicSiteUrl } from '@/lib/seo';
import './globals.css';

const SITE_TITLE = `${DEFAULT_SHOP_NAME}​ | គ្រឿងសំអាង និងថែរក្សាស្បែកក្នុងស្រុកខ្មែរ | Khmer Skincare & Beauty Cambodia`;
/** Other names people search for the shop by (search engines ignore upper/lower case). */
const ALTERNATE_NAMES = ['LS Beauty', 'LS Beauty Cambodia', 'LS Cambodia', 'Beauty LS', 'lsbeauty.shop'];
const SITE_DESCRIPTION =
  'ទិញគ្រឿងសំអាង និងផលិតផលថែរក្សាស្បែកក្នុងស្រុកខ្មែរពិតប្រាកដ ១០០% នៅភ្នំពេញ។ លក់រាយ និងលក់ដុំតម្លៃពិសេស បង់ប្រាក់ងាយស្រួលតាម KHQR។ LS Beauty Cambodia: 100% authentic Khmer local skincare & beauty in Phnom Penh — retail & wholesale with instant KHQR checkout.';

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getPublicSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: SITE_TITLE,
      template: `%s | ${DEFAULT_SHOP_NAME}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: DEFAULT_SHOP_NAME,
    authors: [{ name: DEFAULT_SHOP_NAME, url: siteUrl }],
    creator: DEFAULT_SHOP_NAME,
    publisher: DEFAULT_SHOP_NAME,
    category: 'shopping',
    keywords: [
      ...new Set([DEFAULT_SHOP_NAME, ...ALTERNATE_NAMES]),
      'Beauty Cambodia',
      'គ្រឿងសំអាងខ្មែរ',
      'ផលិតផលថែរក្សាស្បែក',
      'ផលិតផលក្នុងស្រុកខ្មែរ',
      'ហាងគ្រឿងសំអាងភ្នំពេញ',
      'លក់រាយ លក់ដុំ គ្រឿងសំអាង',
      'Khmer skincare',
      'Cambodia beauty shop',
      'Phnom Penh skincare',
      'wholesale skincare Cambodia',
      'KHQR beauty store',
    ],
    alternates: {
      canonical: '/',
    },
    verification: {
      google: 'ZJk4igrRp_f5vjqZypCqnS-IfJXX6dqXIY5H7urdL9M',
    },
    openGraph: {
      type: 'website',
      url: siteUrl,
      siteName: DEFAULT_SHOP_NAME,
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      locale: 'km_KH',
      alternateLocale: ['en_US'],
      images: [
        {
          url: '/api/shop/logo',
          width: 512,
          height: 512,
          alt: `${DEFAULT_SHOP_NAME} | Authentic Khmer Skincare & Beauty in Phnom Penh`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: ['/api/shop/logo'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#191a1f',
  width: 'device-width',
  initialScale: 1,
};

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400..800&family=JetBrains+Mono:wght@400..700&family=Kantumruy+Pro:wght@300;400;500;600;700&family=Moul&display=swap';

function buildStructuredData(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Store',
        '@id': `${siteUrl}/#store`,
        name: DEFAULT_SHOP_NAME,
        alternateName: ALTERNATE_NAMES,
        url: siteUrl,
        logo: `${siteUrl}/api/shop/logo`,
        image: `${siteUrl}/api/shop/logo`,
        description: SITE_DESCRIPTION,
        priceRange: '$',
        currenciesAccepted: 'USD',
        paymentAccepted: 'KHQR',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Phnom Penh',
          addressCountry: 'KH',
        },
        areaServed: {
          '@type': 'Country',
          name: 'Cambodia',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: DEFAULT_SHOP_NAME,
        alternateName: ALTERNATE_NAMES,
        inLanguage: ['km-KH', 'en-US'],
        publisher: { '@id': `${siteUrl}/#store` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/products?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  const shop = await fetchShopInfo();
  const siteUrl = getPublicSiteUrl();
  const structuredData = buildStructuredData(siteUrl);
  const nonce = headers().get('x-nonce') || undefined;

  return (
    <html lang={locale}>
      <head>
        <link rel="icon" href="/api/shop/logo" />
        <link rel="apple-touch-icon" href="/api/shop/logo" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <AppRouterCacheProvider options={{ key: 'mui' }}>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Providers initialShop={shop}>{children}</Providers>
          </NextIntlClientProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
