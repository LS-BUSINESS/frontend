'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CHARCOAL } from '@/theme/theme';

/**
 * A single headline number. `highlight` renders the dark hero variant used for the
 * primary metric so the row has one clear focal point.
 */
export default function KpiCard({ label, value, sub, icon, accent = CHARCOAL, loading = false, highlight = false }: {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  accent?: string;
  loading?: boolean;
  highlight?: boolean;
}) {
  const ink = highlight ? '#fff' : 'text.primary';
  const muted = highlight ? 'rgba(255,255,255,.62)' : 'text.secondary';

  return (
    <Card
      sx={{
        p: 2.25, height: '100%', position: 'relative', overflow: 'hidden',
        ...(highlight && {
          bgcolor: CHARCOAL, borderColor: CHARCOAL, color: '#fff',
          backgroundImage: `radial-gradient(120% 90% at 100% 0%, ${accent}40 0%, transparent 60%)`,
        }),
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <Box
          sx={{
            width: 28, height: 28, borderRadius: 2, display: 'grid', placeItems: 'center', flexShrink: 0,
            bgcolor: highlight ? 'rgba(255,255,255,.1)' : `${accent}14`,
            color: highlight ? '#fff' : accent,
            '& svg': { fontSize: 17 },
          }}
        >
          {icon}
        </Box>
        <Typography fontSize={12.5} fontWeight={600} color={muted} noWrap>{label}</Typography>
      </Stack>

      {loading ? (
        <>
          <Skeleton width="70%" height={34} sx={highlight ? { bgcolor: 'rgba(255,255,255,.12)' } : undefined} />
          <Skeleton width="45%" height={18} sx={highlight ? { bgcolor: 'rgba(255,255,255,.12)' } : undefined} />
        </>
      ) : (
        <>
          <Typography className="mono" fontWeight={750} color={ink} fontSize={{ xs: 21, md: 25 }} lineHeight={1.15} letterSpacing="-0.02em" noWrap>
            {value}
          </Typography>
          {sub && <Typography fontSize={12} color={muted} sx={{ mt: 0.5 }} noWrap>{sub}</Typography>}
        </>
      )}
    </Card>
  );
}
