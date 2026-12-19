import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LogoMark from '@/components/shop/LogoMark';
import AdminChristmasScene from '@/components/admin/AdminChristmasScene';
import { DEFAULT_SHOP_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: { absolute: `${DEFAULT_SHOP_NAME} | Admin` },
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{
      minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2, position: 'relative', overflow: 'hidden',
    }}>
      <AdminChristmasScene />
      <Box sx={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
          <LogoMark size={36} metallic />
          <Typography fontWeight={800} fontSize={18} color="#fff" sx={{ textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Admin panel</Typography>
        </Stack>
        <Card sx={{ p: { xs: 3, sm: 4 }, bgcolor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)' }}>{children}</Card>
      </Box>
    </Box>
  );
}
