'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { SHOP } from '@/theme/shop';

/** Home-page section heading with an optional "View all" link on the right. */
export default function SectionHeading({ title, link }: { title: string; link?: { href: string; label: string } }) {
  return (
    <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={2} sx={{ mb: { xs: 2, md: 2.5 } }}>
      <Typography component="h2" fontWeight={800} letterSpacing="-0.02em" fontSize={{ xs: 21, md: 26 }}>{title}</Typography>
      {link && (
        <Box component={Link} href={link.href}
          sx={{
            display: 'inline-flex', alignItems: 'center', gap: 0.5, flexShrink: 0, fontSize: 14, fontWeight: 650, color: SHOP.ink,
            '& svg': { fontSize: 17, transition: 'transform .2s' }, '&:hover': { color: 'primary.main', '& svg': { transform: 'translateX(3px)' } },
          }}>
          {link.label}
          <ArrowForward />
        </Box>
      )}
    </Stack>
  );
}
