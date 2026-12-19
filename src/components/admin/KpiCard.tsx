'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function KpiCard({ label, value, sub, icon, accent = '#191a1f', loading = false }: {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  accent?: string;
  loading?: boolean;
}) {
  return (
    <Card sx={{ p: 2.25, height: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontSize={13} color="text.secondary" fontWeight={600} noWrap>{label}</Typography>
          {loading ? (
            <Skeleton width={110} height={40} />
          ) : (
            <Typography className="mono" fontWeight={800} fontSize={{ xs: 22, md: 26 }} sx={{ mt: 0.5, lineHeight: 1.2 }} noWrap>
              {value}
            </Typography>
          )}
          {sub && !loading && <Typography fontSize={12.5} color="text.secondary" sx={{ mt: 0.5 }} noWrap>{sub}</Typography>}
        </Box>
        <Box sx={{
          width: 40, height: 40, borderRadius: 2.5, display: 'grid', placeItems: 'center', flexShrink: 0,
          bgcolor: `${accent}14`, color: accent, '& svg': { fontSize: 22 },
        }}>
          {icon}
        </Box>
      </Stack>
    </Card>
  );
}
