'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DonutSmallOutlined from '@mui/icons-material/DonutSmallOutlined';
import { money } from '@/lib/format';
import type { StatsSummary } from '@/lib/api/types';
import SectionCard, { EmptyNote } from '@/components/admin/SectionCard';
import { SERIES } from './chartStyle';

const pct = (part: number, total: number) => (total > 0 ? (part / total) * 100 : 0);

/**
 * Retail vs wholesale share of paid revenue. Two parts read better as one split bar
 * with labelled numbers than as a donut.
 */
export default function SalesMixCard({ summary, loading }: { summary?: StatsSummary; loading: boolean }) {
  const parts = summary ? [
    { label: 'Retail', revenue: summary.retailRevenue, orders: summary.retailCount, color: SERIES[0] },
    { label: 'Wholesale', revenue: summary.wholesaleRevenue, orders: summary.wholesaleCount, color: SERIES[1] },
  ] : [];
  const total = parts.reduce((t, p) => t + p.revenue, 0);

  return (
    <SectionCard title="Retail vs wholesale" subtitle="Share of paid revenue">
      {loading ? (
        <Stack spacing={2}><Skeleton variant="rounded" height={14} /><Skeleton height={48} /><Skeleton height={48} /></Stack>
      ) : total === 0 ? (
        <EmptyNote icon={<DonutSmallOutlined />}>No paid revenue in this period</EmptyNote>
      ) : (
        <Stack spacing={2.5}>
          <Stack direction="row" spacing="2px" sx={{ height: 14 }} role="img" aria-label={parts.map((p) => `${p.label} ${pct(p.revenue, total).toFixed(0)}%`).join(', ')}>
            {parts.filter((p) => p.revenue > 0).map((p) => (
              <Tooltip key={p.label} title={`${p.label} · ${money(p.revenue)}`} placement="top">
                <Box sx={{ width: `${pct(p.revenue, total)}%`, minWidth: 6, bgcolor: p.color, borderRadius: 1, transition: 'opacity .15s', '&:hover': { opacity: 0.85 } }} />
              </Tooltip>
            ))}
          </Stack>

          <Stack spacing={1.5}>
            {parts.map((p) => (
              <Stack key={p.label} direction="row" alignItems="center" spacing={1.25}>
                <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: p.color, flexShrink: 0 }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontSize={13.5} fontWeight={600}>{p.label}</Typography>
                  <Typography fontSize={12} color="text.secondary">{p.orders} paid orders</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography className="mono" fontSize={14} fontWeight={700}>{money(p.revenue)}</Typography>
                  <Typography className="mono" fontSize={12} color="text.secondary">{pct(p.revenue, total).toFixed(1)}%</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Stack>
      )}
    </SectionCard>
  );
}
