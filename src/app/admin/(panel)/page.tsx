'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { LineChart } from '@mui/x-charts/LineChart';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import PaidOutlined from '@mui/icons-material/PaidOutlined';
import ShoppingCartCheckoutOutlined from '@mui/icons-material/ShoppingCartCheckoutOutlined';
import RemoveShoppingCartOutlined from '@mui/icons-material/RemoveShoppingCartOutlined';
import HourglassTopOutlined from '@mui/icons-material/HourglassTopOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import { useSnackbar } from 'notistack';
import KpiCard from '@/components/admin/KpiCard';
import ChartCard from '@/components/admin/ChartCard';
import DateRangeFilter, { presetRange, type DateRange } from '@/components/admin/DateRangeFilter';
import OrderActionDialog, { type OrderAction } from '@/components/admin/OrderActionDialog';
import StatusChip from '@/components/common/StatusChip';
import ProductImage from '@/components/shop/ProductImage';
import { adminOrdersApi, adminStatsApi } from '@/lib/api/admin';
import { errorMessage, saveBlob } from '@/lib/api/client';
import { dateTime, money } from '@/lib/format';
import type { AdminOrderSummary, Stats } from '@/lib/api/types';

/** Categorical slots in fixed order (validated: CVD + normal-vision separation on white). */
const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'];
const GRID = { stroke: '#ececf0' };
const AXIS_SX = {
  '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': { stroke: '#d1d5db' },
  '& .MuiChartsAxis-tickLabel': { fill: '#6b7280', fontSize: 11 },
  '& .MuiChartsGrid-line': GRID,
};

const usd = (v: number | null) => (v == null ? '' : money(v));
const shortUsd = (v: number) => (Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`);

function OrdersTable({ title, rows, loading, empty, columns, action }: {
  title: string;
  rows: AdminOrderSummary[];
  loading: boolean;
  empty: string;
  columns: Array<'customer' | 'phone' | 'total' | 'status' | 'paidMarked' | 'confirmed' | 'created' | 'expires'>;
  action?: (o: AdminOrderSummary) => React.ReactNode;
}) {
  const head: Record<string, string> = {
    customer: 'Customer', phone: 'Phone', total: 'Total', status: 'Status',
    paidMarked: 'Marked paid', confirmed: 'Confirmed', created: 'Created', expires: 'Expired',
  };
  const cell = (o: AdminOrderSummary, c: string) => {
    switch (c) {
      case 'customer': return <><Typography fontSize={13.5} fontWeight={600} noWrap>{o.customerName}</Typography>{o.telegramUsername && <Typography fontSize={12} color="text.secondary">@{o.telegramUsername}</Typography>}</>;
      case 'phone': return <a href={`tel:${o.phone}`} className="mono">{o.phone}</a>;
      case 'total': return <span className="mono">{money(o.total)}</span>;
      case 'status': return <StatusChip status={o.status} />;
      case 'paidMarked': return dateTime(o.paidMarkedAt);
      case 'confirmed': return dateTime(o.confirmedAt);
      case 'created': return dateTime(o.createdAt);
      case 'expires': return dateTime(o.expiresAt);
      default: return null;
    }
  };
  return (
    <Card sx={{ p: 2.5, height: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography fontWeight={800}>{title}</Typography>
      </Stack>
      {loading ? (
        <Stack spacing={1}>{[0, 1, 2].map((i) => <Skeleton key={i} height={36} />)}</Stack>
      ) : rows.length === 0 ? (
        <Typography color="text.secondary" fontSize={14} sx={{ py: 3, textAlign: 'center' }}>{empty}</Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ pl: 0 }}>Order</TableCell>
                {columns.map((c) => <TableCell key={c} align={c === 'total' ? 'right' : 'left'}>{head[c]}</TableCell>)}
                {action && <TableCell align="right" sx={{ pr: 0 }} />}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell sx={{ pl: 0 }}>
                    <Link href={`/admin/orders?order=${encodeURIComponent(o.orderNumber)}`} className="mono" style={{ fontWeight: 700 }}>{o.orderNumber}</Link>
                    <Typography fontSize={11.5} color="text.secondary">{o.mode === 'WHOLESALE' ? 'Wholesale' : 'Retail'} · {o.itemCount} items</Typography>
                  </TableCell>
                  {columns.map((c) => (
                    <TableCell key={c} align={c === 'total' ? 'right' : 'left'} sx={{ whiteSpace: 'nowrap' }}>{cell(o, c)}</TableCell>
                  ))}
                  {action && <TableCell align="right" sx={{ pr: 0, whiteSpace: 'nowrap' }}>{action(o)}</TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [range, setRange] = useState<DateRange>(() => presetRange('7d'));
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [awaiting, setAwaiting] = useState<AdminOrderSummary[] | null>(null);
  const [latestPaid, setLatestPaid] = useState<AdminOrderSummary[] | null>(null);
  const [latestAbandoned, setLatestAbandoned] = useState<AdminOrderSummary[] | null>(null);
  const [act, setAct] = useState<{ order: AdminOrderSummary; action: OrderAction } | null>(null);
  const [exporting, setExporting] = useState<'csv' | 'xlsx' | null>(null);

  const loadStats = useCallback(async () => {
    setStats(null);
    setStatsError(null);
    try {
      setStats(await adminStatsApi.stats(range.from, range.to));
    } catch (err) {
      setStatsError(errorMessage(err));
    }
  }, [range.from, range.to]);

  const loadTables = useCallback(async () => {
    const [a, p, ab] = await Promise.allSettled([
      adminOrdersApi.list({ status: ['PAYMENT_SUBMITTED'], sort: 'paid_marked', size: 20 }),
      adminOrdersApi.list({ status: ['SUCCESS', 'COMPLETED'], sort: 'confirmed_desc', size: 8 }),
      adminOrdersApi.list({ status: ['ABANDONED'], sort: 'newest', size: 8 }),
    ]);
    setAwaiting(a.status === 'fulfilled' ? a.value.content : []);
    setLatestPaid(p.status === 'fulfilled' ? p.value.content : []);
    setLatestAbandoned(ab.status === 'fulfilled' ? ab.value.content : []);
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadTables();
    const id = setInterval(() => void loadTables(), 20_000);
    return () => clearInterval(id);
  }, [loadTables]);

  const exportFile = async (format: 'csv' | 'xlsx') => {
    setExporting(format);
    try {
      const blob = await adminStatsApi.export(range.from, range.to, format);
      saveBlob(blob, `orders_${range.from}_${range.to}.${format}`);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setExporting(null);
    }
  };

  const s = stats?.summary;
  const daily = useMemo(() => stats?.daily ?? [], [stats]);
  const days = daily.map((d) => dayjs(d.date).format('DD MMM'));
  const top = useMemo(() => (stats?.topProducts ?? []).slice(0, 10), [stats]);
  const loading = !stats && !statsError;
  const noOrders = !!s && s.totalOrders === 0;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={1.5}>
        <DateRangeFilter value={range} onChange={setRange} />
        <ButtonGroup variant="outlined" color="inherit" size="small" sx={{ bgcolor: '#fff', alignSelf: { xs: 'flex-start', md: 'auto' } }}>
          <Button startIcon={<FileDownloadOutlined />} disabled={!!exporting} onClick={() => exportFile('csv')}>CSV</Button>
          <Button startIcon={<FileDownloadOutlined />} disabled={!!exporting} onClick={() => exportFile('xlsx')}>Excel</Button>
        </ButtonGroup>
      </Stack>

      {statsError && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => void loadStats()}>Retry</Button>}>{statsError}</Alert>
      )}

      <Grid container spacing={2}>
        {[
          { label: 'Revenue (paid)', value: money(s?.successfulRevenue), sub: `${s?.successfulCount ?? 0} paid orders`, icon: <PaidOutlined />, accent: '#16a34a' },
          { label: 'Orders', value: String(s?.totalOrders ?? 0), sub: `${s?.cancelledCount ?? 0} cancelled`, icon: <ReceiptOutlined />, accent: '#191a1f' },
          { label: 'Awaiting confirmation', value: String(s?.awaitingCount ?? 0), sub: money(s?.awaitingValue), icon: <HourglassTopOutlined />, accent: '#d97706' },
          { label: 'Abandoned', value: String(s?.abandonedCount ?? 0), sub: `${money(s?.abandonedValue)} not paid`, icon: <RemoveShoppingCartOutlined />, accent: '#6b7280' },
          { label: 'Conversion', value: `${Number(s?.conversionRate ?? 0).toFixed(1)}%`, sub: 'paid ÷ all orders', icon: <TrendingUpOutlined />, accent: '#ff6d33' },
          { label: 'Average order', value: money(s?.averageOrderValue), sub: `${s?.pendingCount ?? 0} pending now`, icon: <ShoppingCartCheckoutOutlined />, accent: '#257de0' },
        ].map((k) => (
          <Grid key={k.label} size={{ xs: 6, md: 4, xl: 2 }}>
            <KpiCard {...k} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard
            title="Revenue vs abandoned value"
            subtitle="Paid revenue and the value of orders that expired unpaid, per day (USD)"
            loading={loading}
            empty={noOrders}
            table={{ columns: ['Day', 'Revenue', 'Abandoned'], rows: daily.map((d, i) => [days[i], money(d.revenue), money(d.abandonedValue)]) }}
          >
            <LineChart
              xAxis={[{ scaleType: 'point', data: days }]}
              yAxis={[{ valueFormatter: shortUsd }]}
              series={[
                { data: daily.map((d) => d.revenue), label: 'Revenue', color: SERIES[0], showMark: daily.length <= 31, curve: 'linear', valueFormatter: usd },
                { data: daily.map((d) => d.abandonedValue), label: 'Abandoned', color: SERIES[1], showMark: daily.length <= 31, curve: 'linear', valueFormatter: usd },
              ]}
              grid={{ horizontal: true }}
              margin={{ left: 56, right: 28, top: 40, bottom: 28 }}
              slotProps={{ legend: { position: { vertical: 'top', horizontal: 'left' }, padding: 0, itemMarkWidth: 10, itemMarkHeight: 10, labelStyle: { fontSize: 12 } } }}
              sx={{ ...AXIS_SX, '& .MuiLineElement-root': { strokeWidth: 2 } }}
            />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard
            title="Retail vs wholesale"
            subtitle="Share of paid revenue"
            loading={loading}
            empty={!s || s.retailRevenue + s.wholesaleRevenue === 0}
            table={{
              columns: ['Mode', 'Revenue', 'Orders'],
              rows: [['Retail', money(s?.retailRevenue), s?.retailCount ?? 0], ['Wholesale', money(s?.wholesaleRevenue), s?.wholesaleCount ?? 0]],
            }}
          >
            <PieChart
              series={[{
                data: [
                  { id: 0, value: s?.retailRevenue ?? 0, label: `Retail · ${money(s?.retailRevenue)}`, color: SERIES[0] },
                  { id: 1, value: s?.wholesaleRevenue ?? 0, label: `Wholesale · ${money(s?.wholesaleRevenue)}`, color: SERIES[1] },
                ],
                innerRadius: 62,
                outerRadius: 100,
                paddingAngle: 1.5,
                cornerRadius: 4,
                cx: '50%',
                valueFormatter: (v) => money(v.value),
                highlightScope: { fade: 'global', highlight: 'item' },
              }]}
              margin={{ top: 10, bottom: 70, left: 10, right: 10 }}
              slotProps={{ legend: { direction: 'column', position: { vertical: 'bottom', horizontal: 'middle' }, padding: 0, itemMarkWidth: 10, itemMarkHeight: 10, labelStyle: { fontSize: 12.5 } } }}
              sx={{ '& .MuiPieArc-root': { stroke: '#fff', strokeWidth: 2 } }}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <ChartCard
            title="Orders per day by status"
            subtitle="Orders created each day, by their current status"
            loading={loading}
            empty={noOrders}
            table={{
              columns: ['Day', 'Paid', 'Awaiting', 'Pending', 'Abandoned', 'Cancelled'],
              rows: daily.map((d, i) => [days[i], d.successCount, d.awaitingCount, d.pendingCount, d.abandonedCount, d.cancelledCount]),
            }}
          >
            <BarChart
              xAxis={[{ scaleType: 'band' as const, data: days }]}
              series={[
                { data: daily.map((d) => d.successCount), label: 'Paid', stack: 'all', color: SERIES[0] },
                { data: daily.map((d) => d.awaitingCount), label: 'Awaiting', stack: 'all', color: SERIES[1] },
                { data: daily.map((d) => d.pendingCount), label: 'Pending', stack: 'all', color: SERIES[2] },
                { data: daily.map((d) => d.abandonedCount), label: 'Abandoned', stack: 'all', color: SERIES[3] },
                { data: daily.map((d) => d.cancelledCount), label: 'Cancelled', stack: 'all', color: SERIES[4] },
              ]}
              grid={{ horizontal: true }}
              margin={{ left: 40, right: 16, top: 44, bottom: 28 }}
              slotProps={{ legend: { position: { vertical: 'top', horizontal: 'left' }, padding: 0, itemMarkWidth: 10, itemMarkHeight: 10, labelStyle: { fontSize: 12 } } }}
              sx={{ ...AXIS_SX, '& .MuiBarElement-root': { stroke: '#fff', strokeWidth: 2 } }}
            />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <ChartCard
            title="Top 10 products"
            subtitle="By paid revenue"
            loading={loading}
            empty={top.length === 0}
            table={{
              columns: ['Product', 'Revenue', 'Qty'],
              rows: top.map((p) => [
                <Stack key={`${p.productId ?? p.name}`} direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 24, height: 24, flexShrink: 0 }}>
                    <ProductImage src={p.imageUrl} alt={p.name} radius={1} />
                  </Box>
                  <span>{p.name}</span>
                </Stack>,
                money(p.revenue),
                p.qty,
              ]),
            }}
          >
            <Box sx={{ position: 'relative', height: '100%' }}>
              <BarChart
                layout="horizontal"
                borderRadius={4}
                yAxis={[{
                  scaleType: 'band' as const,
                  data: top.map((p) => p.name),
                  valueFormatter: (v: string, ctx) => (ctx.location === 'tick' && v.length > 18 ? `${v.slice(0, 17)}…` : v),
                }]}
                xAxis={[{ valueFormatter: shortUsd }]}
                series={[{ data: top.map((p) => p.revenue), label: 'Revenue', color: SERIES[0], valueFormatter: usd }]}
                grid={{ vertical: true }}
                margin={{ left: 196, right: 20, top: 10, bottom: 28 }}
                slotProps={{ legend: { hidden: true } }}
                sx={AXIS_SX}
              />
              <Stack
                justifyContent="space-around"
                alignItems="center"
                sx={{
                  position: 'absolute',
                  top: 10,
                  bottom: 28,
                  left: 2,
                  width: 24,
                  pointerEvents: 'none',
                }}
              >
                {top.map((p, idx) => (
                  <Box key={`${p.productId ?? p.name}-${idx}`} sx={{ width: 22, height: 22, flexShrink: 0 }}>
                    <ProductImage src={p.imageUrl} alt={p.name} radius={1} />
                  </Box>
                ))}
              </Stack>
            </Box>
          </ChartCard>
        </Grid>
      </Grid>

      <OrdersTable
        title={`Awaiting confirmation${awaiting?.length ? ` (${awaiting.length})` : ''}`}
        rows={awaiting ?? []}
        loading={awaiting === null}
        empty="No payments waiting — all caught up."
        columns={['customer', 'phone', 'total', 'paidMarked']}
        action={(o) => (
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button size="small" variant="contained" color="success" onClick={() => setAct({ order: o, action: 'confirm' })}>Confirm</Button>
            <Button size="small" variant="outlined" color="error" onClick={() => setAct({ order: o, action: 'reject' })}>Reject</Button>
          </Stack>
        )}
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, xl: 6 }}>
          <OrdersTable title="Latest successful orders" rows={latestPaid ?? []} loading={latestPaid === null}
            empty="No paid orders yet." columns={['customer', 'total', 'status', 'confirmed']} />
        </Grid>
        <Grid size={{ xs: 12, xl: 6 }}>
          <OrdersTable title="Latest abandoned orders" rows={latestAbandoned ?? []} loading={latestAbandoned === null}
            empty="No abandoned orders." columns={['customer', 'phone', 'total', 'expires']} />
        </Grid>
      </Grid>

      <OrderActionDialog
        order={act?.order ?? null}
        action={act?.action ?? null}
        onClose={() => setAct(null)}
        onDone={() => {
          void loadTables();
          void loadStats();
        }}
      />
    </Stack>
  );
}
