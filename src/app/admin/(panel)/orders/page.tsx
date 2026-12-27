'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import { DataGrid, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import StatusChip, { STATUS_COLORS, STATUS_LABELS_EN } from '@/components/common/StatusChip';
import OrderDetailDrawer from '@/components/admin/OrderDetailDrawer';
import { adminOrdersApi, type OrderQuery } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useDebounced } from '@/hooks/useDebounced';
import { dateTime, money } from '@/lib/format';
import type { AdminOrderSummary, Mode, OrderStatus, Page } from '@/lib/api/types';

const STATUSES = Object.keys(STATUS_LABELS_EN) as OrderStatus[];

function OrdersView() {
  const t = useTranslations('admin');
  const tStatus = useTranslations('status');
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const [statuses, setStatuses] = useState<OrderStatus[]>(() =>
    (params.get('status')?.split(',').filter((s): s is OrderStatus => STATUSES.includes(s as OrderStatus))) ?? []);
  const [mode, setMode] = useState<Mode | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<NonNullable<OrderQuery['sort']>>('newest');
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [data, setData] = useState<Page<AdminOrderSummary> | null>(null);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const debouncedSearch = useDebounced(search.trim(), 350);

  const query: OrderQuery = useMemo(() => ({
    status: statuses,
    mode: mode || undefined,
    from: from || undefined,
    to: to || undefined,
    search: debouncedSearch || undefined,
    sort,
    page: pagination.page,
    size: pagination.pageSize,
  }), [statuses, mode, from, to, debouncedSearch, sort, pagination]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await adminOrdersApi.list(query));
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [query, enqueueSnackbar]);

  useEffect(() => {
    void load();
  }, [load]);

  // reset to the first page whenever a filter changes
  useEffect(() => {
    setPagination((p) => (p.page === 0 ? p : { ...p, page: 0 }));
  }, [statuses, mode, from, to, debouncedSearch, sort]);

  // ?order=NUMBER opens the detail drawer (links from the dashboard)
  const orderParam = params.get('order');
  useEffect(() => {
    if (!orderParam) return;
    adminOrdersApi.list({ search: orderParam, size: 5 })
      .then((p) => {
        const hit = p.content.find((o) => o.orderNumber === orderParam);
        if (hit) setOpenId(hit.id);
        else enqueueSnackbar(`Order ${orderParam} not found`, { variant: 'warning' });
      })
      .catch(() => undefined);
  }, [orderParam, enqueueSnackbar]);

  const closeDrawer = () => {
    setOpenId(null);
    if (orderParam) {
      const next = new URLSearchParams(params.toString());
      next.delete('order');
      router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
    }
  };

  const columns: GridColDef<AdminOrderSummary>[] = [
    {
      field: 'orderNumber', headerName: t('orders.colOrder'), width: 150,
      renderCell: (p) => <Typography className="mono" fontWeight={700} fontSize={13.5}>{p.value}</Typography>,
    },
    { field: 'status', headerName: t('orders.colStatus'), width: 190, renderCell: (p) => <StatusChip status={p.row.status} label={tStatus(p.row.status)} /> },
    {
      field: 'customerName', headerName: t('orders.colCustomer'), flex: 1, minWidth: 170,
      renderCell: (p) => (
        <Box sx={{ lineHeight: 1.3, py: 1 }}>
          <Typography fontSize={13.5} fontWeight={600} noWrap>{p.row.customerName}</Typography>
          <Typography fontSize={12} color="text.secondary" noWrap>
            {p.row.telegramUsername ? `@${p.row.telegramUsername}` : t('orders.noTelegram')}
          </Typography>
        </Box>
      ),
    },
    { field: 'phone', headerName: t('orders.colPhone'), width: 140, renderCell: (p) => <span className="mono">{p.value}</span> },
    { field: 'mode', headerName: t('orders.colMode'), width: 105, valueFormatter: (v: Mode) => (v === 'WHOLESALE' ? t('common.wholesale') : t('common.retail')) },
    { field: 'itemCount', headerName: t('orders.colItems'), width: 75, type: 'number' },
    {
      field: 'total', headerName: t('orders.colTotal'), width: 115, type: 'number',
      renderCell: (p) => <span className="mono" style={{ fontWeight: 700 }}>{money(p.value)}</span>,
    },
    {
      field: 'hasProof', headerName: t('orders.colProof'), width: 90,
      renderCell: (p) => (p.value ? <Chip size="small" label={t('common.yes')} color="success" variant="outlined" /> : <span style={{ color: '#9ca3af' }}>—</span>),
    },
    { field: 'createdAt', headerName: t('orders.colCreated'), width: 150, valueFormatter: (v: string) => dateTime(v) },
    { field: 'paidMarkedAt', headerName: t('orders.colMarkedPaid'), width: 150, valueFormatter: (v: string | null) => dateTime(v) },
  ];

  const toggleStatus = (s: OrderStatus) =>
    setStatuses((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  const hasFilters = statuses.length > 0 || mode || from || to || search;

  return (
    <Stack spacing={2}>
      <Card sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {STATUSES.map((s) => {
              const on = statuses.includes(s);
              return (
                <Chip
                  key={s}
                  label={tStatus(s)}
                  onClick={() => toggleStatus(s)}
                  variant={on ? 'filled' : 'outlined'}
                  sx={on ? { bgcolor: STATUS_COLORS[s].bg, color: STATUS_COLORS[s].fg, fontWeight: 700, borderColor: 'transparent' } : undefined}
                />
              );
            })}
          </Stack>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
            <TextField size="small" placeholder={t('orders.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: 1, minWidth: 220 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> }} />
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>{t('orders.mode')}</InputLabel>
              <Select label={t('orders.mode')} value={mode} onChange={(e) => setMode(e.target.value as Mode | '')}>
                <MenuItem value="">{t('common.all')}</MenuItem>
                <MenuItem value="RETAIL">{t('common.retail')}</MenuItem>
                <MenuItem value="WHOLESALE">{t('common.wholesale')}</MenuItem>
              </Select>
            </FormControl>
            <TextField size="small" type="date" label={t('orders.from')} value={from} onChange={(e) => setFrom(e.target.value)} InputLabelProps={{ shrink: true }} />
            <TextField size="small" type="date" label={t('orders.to')} value={to} onChange={(e) => setTo(e.target.value)} InputLabelProps={{ shrink: true }} />
            <FormControl size="small" sx={{ minWidth: 170 }}>
              <InputLabel>{t('orders.sort')}</InputLabel>
              <Select label={t('orders.sort')} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
                <MenuItem value="newest">{t('orders.sortNewest')}</MenuItem>
                <MenuItem value="oldest">{t('orders.sortOldest')}</MenuItem>
                <MenuItem value="total_desc">{t('orders.sortTotalDesc')}</MenuItem>
                <MenuItem value="paid_marked">{t('orders.sortPaidMarked')}</MenuItem>
                <MenuItem value="confirmed_desc">{t('orders.sortConfirmedDesc')}</MenuItem>
              </Select>
            </FormControl>
            <Stack direction="row" spacing={1}>
              {hasFilters && (
                <Button color="inherit" onClick={() => { setStatuses([]); setMode(''); setFrom(''); setTo(''); setSearch(''); }}>{t('common.clear')}</Button>
              )}
              <Button variant="outlined" color="inherit" startIcon={<RefreshOutlined />} onClick={() => void load()}>{t('common.refresh')}</Button>
            </Stack>
          </Stack>
        </Stack>
      </Card>

      <Card sx={{ p: 0, overflow: 'hidden' }}>
        <DataGrid
          rows={data?.content ?? []}
          columns={columns}
          rowCount={data?.totalElements ?? 0}
          loading={loading}
          paginationMode="server"
          paginationModel={pagination}
          onPaginationModelChange={setPagination}
          pageSizeOptions={[10, 25, 50, 100]}
          disableColumnFilter
          disableColumnSorting
          disableRowSelectionOnClick
          onRowClick={(p) => setOpenId(p.row.id)}
          getRowHeight={() => 56}
          autoHeight
          sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' }, '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' } }}
          localeText={{ noRowsLabel: hasFilters ? t('orders.noMatch') : t('orders.noOrders') }}
        />
      </Card>

      <OrderDetailDrawer
        orderId={openId}
        onClose={closeDrawer}
        onChanged={(o) => setData((d) => (d ? { ...d, content: d.content.map((r) => (r.id === o.id ? { ...r, ...o } : r)) } : d))}
      />
    </Stack>
  );
}

export default function OrdersPage() {
  return (
    <Suspense>
      <OrdersView />
    </Suspense>
  );
}
