'use client';

import type { FormEventHandler, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';

const PAD = { xs: 2, md: 2.5 };

/**
 * The admin panel's one card pattern:
 * header (optional icon tile, title, subtitle, small actions) · body · optional footer.
 * Pass `onSubmit` to render the card as a form (the footer's submit button then works with Enter).
 */
export default function SectionCard({ title, subtitle, icon, action, footer, onSubmit, children, sx }: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <Card
      component={onSubmit ? 'form' : 'div'}
      onSubmit={onSubmit}
      noValidate={onSubmit ? true : undefined}
      sx={[{ p: PAD, height: '100%', display: 'flex', flexDirection: 'column' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'flex-start' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ minWidth: 0 }}>
          {icon && (
            <Box sx={{
              width: 34, height: 34, borderRadius: 2.5, display: 'grid', placeItems: 'center', flexShrink: 0,
              bgcolor: '#f4f4f6', color: 'text.primary', '& svg': { fontSize: 19 },
            }}>
              {icon}
            </Box>
          )}
          <Box sx={{ minWidth: 0, pt: icon ? 0.25 : 0 }}>
            <Typography component="h2" fontWeight={750} fontSize={15} letterSpacing="-0.01em" lineHeight={1.35}>{title}</Typography>
            {subtitle && <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.25 }}>{subtitle}</Typography>}
          </Box>
        </Stack>
        {action && <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>{action}</Stack>}
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</Box>

      {footer && (
        <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={1}
          sx={{ mt: 2.5, mx: { xs: -2, md: -2.5 }, mb: { xs: -2, md: -2.5 }, px: PAD, py: 1.5, borderTop: '1px solid', borderColor: 'divider', bgcolor: '#fcfcfd', borderRadius: '0 0 16px 16px' }}>
          {footer}
        </Stack>
      )}
    </Card>
  );
}

/** Centered muted message for empty sections. */
export function EmptyNote({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ flex: 1, py: 4, color: 'text.secondary', textAlign: 'center' }}>
      {icon && <Box sx={{ color: '#c4c4cc', '& svg': { fontSize: 32 } }}>{icon}</Box>}
      <Typography fontSize={13.5} color="text.secondary">{children}</Typography>
    </Stack>
  );
}

/** Small uppercase label that splits a card body into groups. */
export function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <Typography fontSize={11.5} fontWeight={700} color="text.secondary" letterSpacing="0.06em" textTransform="uppercase" sx={{ mb: 1.5 }}>
      {children}
    </Typography>
  );
}
