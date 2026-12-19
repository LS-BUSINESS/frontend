import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Header from '@/components/shop/Header';
import Footer from '@/components/shop/Footer';
import ChristmasBackdrop from '@/components/shop/ChristmasBackdrop';
import ChristmasBottomScene from '@/components/shop/ChristmasBottomScene';
import { SHOP } from '@/theme/shop';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: SHOP.canvas, position: 'relative' }}>
      <ChristmasBackdrop />
      <Suspense fallback={<Box sx={{ height: { xs: 144, md: 150 }, bgcolor: '#fff', borderBottom: `1px solid ${SHOP.line}` }} />}>
        <Header />
      </Suspense>
      <Box component="main" sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
        {children}
      </Box>
      <ChristmasBottomScene />
      <Footer />
    </Box>
  );
}
