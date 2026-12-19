'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { SHOP } from '@/theme/shop';

/** Soft tinted backdrop that presents the virtual store card like a product shot. */
export default function CardStage({ children }: { children: ReactNode }) {
  return (
    <Box sx={{
      px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 5 }, borderRadius: SHOP.radius.lg, border: `1px solid ${SHOP.tintStrong}`,
      background: `radial-gradient(120% 80% at 50% 0%, #fff 0%, ${SHOP.tint} 70%, ${SHOP.tintStrong} 100%)`,
    }}>
      <Box sx={{ maxWidth: 440, mx: 'auto' }}>{children}</Box>
    </Box>
  );
}
