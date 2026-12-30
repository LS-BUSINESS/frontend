'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';
import theme from '@/theme/theme';
import { useCart } from '@/store/cart';
import { InitialShopProvider, useShop, useShopInfo } from '@/store/shop';
import type { ShopInfo } from '@/lib/api/types';

function setDocumentFavicon(href: string) {
  document.querySelectorAll("link[rel*='icon']").forEach((el) => el.remove());
  for (const rel of ['icon', 'shortcut icon', 'apple-touch-icon']) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    document.head.appendChild(link);
  }
}

export default function Providers({ initialShop, children }: { initialShop: ShopInfo | null; children: ReactNode }) {
  return (
    <InitialShopProvider shop={initialShop}>
      <AppProviders>{children}</AppProviders>
    </InitialShopProvider>
  );
}

function AppProviders({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const loadShop = useShop((s) => s.load);
  const logoUrl = useShopInfo().logoUrl;

  useEffect(() => {
    // persisted stores are rehydrated after mount to avoid SSR hydration mismatches
    useCart.persist.rehydrate();
    void loadShop();
  }, [loadShop]);

  useEffect(() => {
    if (!logoUrl) return;
    setDocumentFavicon(logoUrl);
  }, [logoUrl, pathname]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider
        maxSnack={3}
        autoHideDuration={3500}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        preventDuplicate
      >
        {children}
      </SnackbarProvider>
    </ThemeProvider>
  );
}
