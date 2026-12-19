'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import HourglassTopRounded from '@mui/icons-material/HourglassTopRounded';
import ErrorRounded from '@mui/icons-material/ErrorRounded';
import CancelRounded from '@mui/icons-material/CancelRounded';
import { SHOP } from '@/theme/shop';

export type NoticeTone = 'success' | 'info' | 'warning' | 'error';

const TONES: Record<NoticeTone, { icon: JSX.Element; fg: string; bg: string; line: string }> = {
  success: { icon: <CheckCircleRounded />, fg: '#15803d', bg: '#f0fdf4', line: '#bbf7d0' },
  info: { icon: <HourglassTopRounded />, fg: '#1d4ed8', bg: '#eff6ff', line: '#bfdbfe' },
  warning: { icon: <ErrorRounded />, fg: '#b45309', bg: '#fffbeb', line: '#fde68a' },
  error: { icon: <CancelRounded />, fg: '#b91c1c', bg: '#fef2f2', line: '#fecaca' },
};

/** Order-state message: icon, title, text and an optional action, in one consistent card. */
export default function StatusNotice({ tone, title, text, action }: {
  tone: NoticeTone;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
}) {
  const c = TONES[tone];
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} role="status"
      sx={{ p: { xs: 2, md: 2.5 }, borderRadius: SHOP.radius.lg, bgcolor: c.bg, border: `1px solid ${c.line}` }}>
      <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ flex: 1 }}>
        <Box sx={{ color: c.fg, display: 'flex', '& svg': { fontSize: 28 } }}>{c.icon}</Box>
        <Box>
          <Typography fontWeight={800} fontSize={16} color={c.fg}>{title}</Typography>
          {text && <Typography fontSize={14} color="#3f3a36" sx={{ mt: 0.25 }}>{text}</Typography>}
        </Box>
      </Stack>
      {action && <Box sx={{ flexShrink: 0, pl: { xs: 5.5, sm: 0 } }}>{action}</Box>}
    </Stack>
  );
}
