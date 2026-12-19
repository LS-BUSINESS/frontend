import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Header from '@/components/shop/Header';
import Footer from '@/components/shop/Footer';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Suspense fallback={<Box sx={{ height: 70, borderBottom: '1px solid #ececf0' }} />}>
        <Header />
      </Suspense>
      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
