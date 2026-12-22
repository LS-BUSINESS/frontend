import type { Metadata, Viewport } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import Providers from '@/components/providers/Providers';
import { DEFAULT_SHOP_NAME, SITE_URL } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${DEFAULT_SHOP_NAME}`, template: `%s · ${DEFAULT_SHOP_NAME}` },
  description: 'Authentic Cambodia Local skincare in Phnom Penh. Retail and wholesale, pay with KHQR.',
};

export const viewport: Viewport = {
  themeColor: '#191a1f',
  width: 'device-width',
  initialScale: 1,
};

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400..800&family=JetBrains+Mono:wght@400..700&family=Kantumruy+Pro:wght@300;400;500;600;700&family=Moul&display=swap';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale}>
      <head>
        <link rel="icon" href="/api/shop/logo" />
        <link rel="apple-touch-icon" href="/api/shop/logo" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body>
        <AppRouterCacheProvider options={{ key: 'mui' }}>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Providers>{children}</Providers>
          </NextIntlClientProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
