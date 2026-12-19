import type { Metadata, Viewport } from 'next';
import { Inter, Kantumruy_Pro, JetBrains_Mono } from 'next/font/google';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import Providers from '@/components/providers/Providers';
import { DEFAULT_SHOP_NAME, SITE_URL } from '@/lib/config';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const kantumruy = Kantumruy_Pro({
  subsets: ['khmer', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-kantumruy',
  display: 'swap',
});
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${DEFAULT_SHOP_NAME} | Korean skincare & makeup`, template: `%s · ${DEFAULT_SHOP_NAME}` },
  description: 'Authentic Korean skincare and makeup in Phnom Penh. Retail and wholesale, pay with KHQR.',
  icons: {
    icon: '/shop-profile.jpg',
    apple: '/shop-profile.jpg',
  },
};

export const viewport: Viewport = {
  themeColor: '#191a1f',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale} className={`${inter.variable} ${kantumruy.variable} ${mono.variable}`}>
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
