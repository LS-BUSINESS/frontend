'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

/** Page title + one-line description, with page-level controls on the right. */
export default function PageHeader({ title, description, actions }: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Stack direction={{ xs: 'column', lg: 'row' }} justifyContent="space-between" alignItems={{ lg: 'flex-end' }} spacing={2}>
      <Box>
        <Typography component="h1" fontSize={{ xs: 22, md: 26 }} fontWeight={750} letterSpacing="-0.02em">{title}</Typography>
        {description && <Typography fontSize={13.5} color="text.secondary" sx={{ mt: 0.25 }}>{description}</Typography>}
      </Box>
      {actions && <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>{actions}</Stack>}
    </Stack>
  );
}

/** Emphasised value inside a description, e.g. the selected period or the signed-in email. */
export function Em({ children }: { children: ReactNode }) {
  return <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{children}</Box>;
}
