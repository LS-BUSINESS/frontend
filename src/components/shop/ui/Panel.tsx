'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';
import { SHOP } from '@/theme/shop';

/** White rounded surface on the warm canvas: the storefront's one container style. */
export default function Panel({ title, children, sx }: { title?: ReactNode; children: ReactNode; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[
      { bgcolor: SHOP.surface, borderRadius: SHOP.radius.lg, border: `1px solid ${SHOP.line}`, boxShadow: SHOP.shadow.soft, p: { xs: 2.25, md: 3 } },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}>
      {title && <Typography component="h2" fontWeight={800} fontSize={18} letterSpacing="-0.01em" sx={{ mb: 2 }}>{title}</Typography>}
      {children}
    </Box>
  );
}
