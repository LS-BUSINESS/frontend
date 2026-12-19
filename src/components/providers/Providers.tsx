'use client';

import { useEffect, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';
import theme from '@/theme/theme';
import { useCart } from '@/store/cart';
import { useShop } from '@/store/shop';
import { useAdminAuth } from '@/lib/adminSession';

export default function Providers({ children }: { children: ReactNode }) {
  const loadShop = useShop((s) => s.load);

  useEffect(() => {
    // persisted stores are rehydrated after mount to avoid SSR hydration mismatches
    useCart.persist.rehydrate();
    useAdminAuth.persist.rehydrate();
    void loadShop();
  }, [loadShop]);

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
