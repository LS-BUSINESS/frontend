'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import BackArrow from '@/components/common/BackArrow';
import { SHOP } from '@/theme/shop';

/** Top of every storefront page: optional back link, title, one-line subtitle, actions on the right. */
export default function PageTitle({ title, subtitle, back, actions }: {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <Box sx={{ mb: { xs: 2.5, md: 4 } }}>
      {back && (
        <Box component={Link} href={back.href}
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, mb: 1.5, fontSize: 14, fontWeight: 600, color: SHOP.muted, '&:hover': { color: SHOP.ink } }}>
          <BackArrow />
          {back.label}
        </Box>
      )}
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'flex-end' }} spacing={1.5}>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h1" fontWeight={800} letterSpacing="-0.025em" lineHeight={1.15} fontSize={{ xs: 26, md: 36 }}>
            {title}
          </Typography>
          {subtitle && <Box sx={{ mt: 0.75, color: SHOP.muted, fontSize: 14.5 }}>{subtitle}</Box>}
        </Box>
        {actions && <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>{actions}</Stack>}
      </Stack>
    </Box>
  );
}
