import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LogoMark from '@/components/shop/LogoMark';
import { DEFAULT_SHOP_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: { absolute: `${DEFAULT_SHOP_NAME} | Admin` },
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{
      minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2,
      background: 'radial-gradient(900px 500px at 100% 0%, rgba(255,109,51,.12), transparent 60%), #f6f6f8',
    }}>
      <Box sx={{ width: '100%', maxWidth: 420 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="center" sx={{ mb: 3 }}>
          <LogoMark size={36} />
          <Typography fontWeight={800} fontSize={18}>Admin panel</Typography>
        </Stack>
        <Card sx={{ p: { xs: 3, sm: 4 } }}>{children}</Card>
      </Box>
    </Box>
  );
}
