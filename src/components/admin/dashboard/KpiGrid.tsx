'use client';

import Grid from '@mui/material/Grid2';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ShoppingCartCheckoutOutlined from '@mui/icons-material/ShoppingCartCheckoutOutlined';
import RemoveShoppingCartOutlined from '@mui/icons-material/RemoveShoppingCartOutlined';
import HourglassTopOutlined from '@mui/icons-material/HourglassTopOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import { useTranslations } from 'next-intl';
import KpiCard from '@/components/admin/KpiCard';
import { ACCENT } from '@/theme/theme';
import { money } from '@/lib/format';
import type { StatsSummary } from '@/lib/api/types';

export default function KpiGrid({ summary, loading }: { summary?: StatsSummary; loading: boolean }) {
  const t = useTranslations('admin');
  const unavailable = { value: '—', sub: t('dashboard.unavailable') };
  const items = [
    { label: t('dashboard.revenue'), value: money(summary?.successfulRevenue), sub: t('dashboard.paidOrdersSub', { count: summary?.successfulCount ?? 0 }), icon: <PaidOutlined />, accent: ACCENT, highlight: true },
    { label: t('dashboard.orders'), value: String(summary?.totalOrders ?? 0), sub: t('dashboard.cancelledSub', { count: summary?.cancelledCount ?? 0 }), icon: <ReceiptOutlined />, accent: '#4b5563' },
    { label: t('dashboard.conversion'), value: `${Number(summary?.conversionRate ?? 0).toFixed(1)}%`, sub: t('dashboard.conversionSub'), icon: <TrendingUpOutlined />, accent: '#16a34a' },
    { label: t('dashboard.averageOrder'), value: money(summary?.averageOrderValue), sub: t('dashboard.pendingSub', { count: summary?.pendingCount ?? 0 }), icon: <ShoppingCartCheckoutOutlined />, accent: '#257de0' },
    { label: t('dashboard.awaiting'), value: String(summary?.awaitingCount ?? 0), sub: money(summary?.awaitingValue), icon: <HourglassTopOutlined />, accent: '#d97706' },
    { label: t('dashboard.abandoned'), value: String(summary?.abandonedCount ?? 0), sub: t('dashboard.abandonedSub', { value: money(summary?.abandonedValue) }), icon: <RemoveShoppingCartOutlined />, accent: '#6b7280' },
  ];

  return (
    <Grid container spacing={2}>
      {items.map((k) => (
        <Grid key={k.label} size={{ xs: 6, md: 4, xl: 2 }}>
          <KpiCard {...k} {...(!summary && !loading && unavailable)} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
}
