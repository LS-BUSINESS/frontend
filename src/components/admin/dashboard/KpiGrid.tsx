'use client';

import Grid from '@mui/material/Grid2';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ShoppingCartCheckoutOutlined from '@mui/icons-material/ShoppingCartCheckoutOutlined';
import RemoveShoppingCartOutlined from '@mui/icons-material/RemoveShoppingCartOutlined';
import HourglassTopOutlined from '@mui/icons-material/HourglassTopOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import KpiCard from '@/components/admin/KpiCard';
import { ACCENT } from '@/theme/theme';
import { money } from '@/lib/format';
import type { StatsSummary } from '@/lib/api/types';

function kpis(s: StatsSummary | undefined) {
  return [
    { label: 'Revenue (paid)', value: money(s?.successfulRevenue), sub: `${s?.successfulCount ?? 0} paid orders`, icon: <PaidOutlined />, accent: ACCENT, highlight: true },
    { label: 'Orders', value: String(s?.totalOrders ?? 0), sub: `${s?.cancelledCount ?? 0} cancelled`, icon: <ReceiptOutlined />, accent: '#4b5563' },
    { label: 'Conversion', value: `${Number(s?.conversionRate ?? 0).toFixed(1)}%`, sub: 'paid ÷ all orders', icon: <TrendingUpOutlined />, accent: '#16a34a' },
    { label: 'Average order', value: money(s?.averageOrderValue), sub: `${s?.pendingCount ?? 0} pending now`, icon: <ShoppingCartCheckoutOutlined />, accent: '#257de0' },
    { label: 'Awaiting confirmation', value: String(s?.awaitingCount ?? 0), sub: money(s?.awaitingValue), icon: <HourglassTopOutlined />, accent: '#d97706' },
    { label: 'Abandoned', value: String(s?.abandonedCount ?? 0), sub: `${money(s?.abandonedValue)} not paid`, icon: <RemoveShoppingCartOutlined />, accent: '#6b7280' },
  ];
}

/** Without a summary (load failed) show a dash rather than zeros that look like real figures. */
const UNAVAILABLE = { value: '—', sub: 'Unavailable' };

export default function KpiGrid({ summary, loading }: { summary?: StatsSummary; loading: boolean }) {
  return (
    <Grid container spacing={2}>
      {kpis(summary).map((k) => (
        <Grid key={k.label} size={{ xs: 6, md: 4, xl: 2 }}>
          <KpiCard {...k} {...(!summary && !loading && UNAVAILABLE)} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
}
