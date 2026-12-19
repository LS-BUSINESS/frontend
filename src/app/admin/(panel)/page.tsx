'use client';

import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import { presetRange, type DateRange } from '@/components/admin/DateRangeFilter';
import OrderActionDialog, { type OrderAction } from '@/components/admin/OrderActionDialog';
import DashboardHeader from '@/components/admin/dashboard/DashboardHeader';
import KpiGrid from '@/components/admin/dashboard/KpiGrid';
import OrdersByStatusChart from '@/components/admin/dashboard/OrdersByStatusChart';
import PaymentQueue from '@/components/admin/dashboard/PaymentQueue';
import RecentOrdersCard from '@/components/admin/dashboard/RecentOrdersCard';
import RevenueChart from '@/components/admin/dashboard/RevenueChart';
import SalesMixCard from '@/components/admin/dashboard/SalesMixCard';
import TopProductsCard from '@/components/admin/dashboard/TopProductsCard';
import { useDashboardData } from '@/components/admin/dashboard/useDashboardData';
import type { AdminOrderSummary } from '@/lib/api/types';

export default function DashboardPage() {
  const [range, setRange] = useState<DateRange>(() => presetRange('7d'));
  const [pending, setPending] = useState<{ order: AdminOrderSummary; action: OrderAction } | null>(null);
  const { stats, statsError, statsLoading, orders, reloadStats, reloadOrders } = useDashboardData(range);

  const summary = stats?.summary;
  const daily = useMemo(() => stats?.daily ?? [], [stats]);
  const days = useMemo(() => daily.map((d) => dayjs(d.date).format('DD MMM')), [daily]);
  // no summary (failed load) counts as empty so charts show our message, not a blank plot
  const noOrders = !summary || summary.totalOrders === 0;

  return (
    <Stack spacing={3} sx={{ maxWidth: 1600, mx: 'auto' }}>
      <DashboardHeader range={range} onRangeChange={setRange} />

      {statsError && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void reloadStats()}>Retry</Button>}>
          {statsError}
        </Alert>
      )}

      <KpiGrid summary={summary} loading={statsLoading} />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueChart daily={daily} days={days} loading={statsLoading} empty={noOrders} />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <PaymentQueue orders={orders.awaiting} onAction={(order, action) => setPending({ order, action })} />
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <OrdersByStatusChart daily={daily} days={days} loading={statsLoading} empty={noOrders} />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <TopProductsCard products={stats?.topProducts ?? []} loading={statsLoading} />
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <SalesMixCard summary={summary} loading={statsLoading} />
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RecentOrdersCard orders={orders} />
        </Grid>
      </Grid>

      <OrderActionDialog
        order={pending?.order ?? null}
        action={pending?.action ?? null}
        onClose={() => setPending(null)}
        onDone={() => {
          void reloadOrders();
          void reloadStats();
        }}
      />
    </Stack>
  );
}
