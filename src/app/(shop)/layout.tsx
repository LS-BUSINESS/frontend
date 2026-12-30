import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Header from '@/components/shop/Header';
import Footer from '@/components/shop/Footer';
import IntroPlayer from '@/components/intros/IntroPlayer';
import SidePosterBanners from '@/components/shop/SidePosterBanners';
import { TemplateBackdrop, TemplateBottomScene } from '@/components/templates/TemplateSlots';
import { DEFAULT_SHOP_NAME } from '@/lib/config';
import { fetchShopInfo } from '@/lib/seo';
import { SHOP } from '@/theme/shop';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const shop = await fetchShopInfo();
  // Settings unreachable: skip the intro rather than flash a default one the shop did not choose
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: SHOP.canvas, position: 'relative' }}>
      <IntroPlayer id={shop ? shop.uiIntro ?? 'floral' : 'none'} shopName={shop?.shopName ?? DEFAULT_SHOP_NAME} logoUrl={shop?.logoUrl || '/ls.png'} />
      <TemplateBackdrop />
      <Suspense fallback={<Box sx={{ height: { xs: 144, md: 150 }, bgcolor: '#fff', borderBottom: `1px solid ${SHOP.line}` }} />}>
        <Header />
      </Suspense>
      <Box component="main" sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
        <SidePosterBanners>{children}</SidePosterBanners>
      </Box>
      <TemplateBottomScene />
      <Footer />
    </Box>
  );
}
