'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlined from '@mui/icons-material/AddOutlined';
import PlaylistAddOutlined from '@mui/icons-material/PlaylistAddOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import StarOutlined from '@mui/icons-material/StarOutlined';
import { DataGrid, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ProductFormDialog from '@/components/admin/ProductFormDialog';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ProductImage from '@/components/shop/ProductImage';
import { adminCatalogApi, adminProductsApi, type AdminProductQuery } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { useDebounced } from '@/hooks/useDebounced';
import { money } from '@/lib/format';
import type { Category, Page, Product } from '@/lib/api/types';

export default function AdminProductsPage() {
  const t = useTranslations('admin');
  const { enqueueSnackbar } = useSnackbar();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [active, setActive] = useState<'' | 'true' | 'false'>('');
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [data, setData] = useState<Page<Product> | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const debounced = useDebounced(search.trim(), 350);

  useEffect(() => {
    adminCatalogApi.categories().then(setCategories).catch(() => undefined);
  }, []);

  const query: AdminProductQuery = useMemo(() => ({
    search: debounced || undefined,
    categoryId: categoryId === '' ? undefined : categoryId,
    active: active === '' ? undefined : active === 'true',
    page: pagination.page,
    size: pagination.pageSize,
  }), [debounced, categoryId, active, pagination]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await adminProductsApi.list(query));
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [query, enqueueSnackbar]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPagination((p) => (p.page === 0 ? p : { ...p, page: 0 }));
  }, [debounced, categoryId, active]);

  const replace = (p: Product) =>
    setData((d) => (d ? { ...d, content: d.content.map((x) => (x.id === p.id ? p : x)) } : d));

  const toggleActive = async (p: Product) => {
    replace({ ...p, active: !p.active });
    try {
      replace(await adminProductsApi.setActive(p.id, !p.active));
      enqueueSnackbar(p.active ? t('products.hiddenToast', { name: p.name }) : t('products.visibleToast', { name: p.name }), { variant: 'success' });
    } catch (err) {
      replace(p);
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    try {
      await adminProductsApi.remove(deleting.id);
      enqueueSnackbar(t('products.deletedToast', { name: deleting.name }), { variant: 'success' });
      setDeleting(null);
      void load();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusyDelete(false);
    }
  };

  const columns: GridColDef<Product>[] = [
    {
      field: 'name', headerName: t('products.colProduct'), flex: 1, minWidth: 260,
      renderCell: (p) => (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, py: 1 }}>
          <Box sx={{ width: 44, flexShrink: 0 }}><ProductImage src={p.row.images[0]} alt={p.row.name} brand={p.row.brand} radius={1.5} /></Box>
          <Box sx={{ minWidth: 0, lineHeight: 1.3 }}>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Typography fontSize={13.5} fontWeight={700} noWrap>{p.row.name}</Typography>
              {p.row.featured && <StarOutlined sx={{ fontSize: 15, color: '#f59e0b' }} />}
            </Stack>
            <Typography fontSize={12} color="text.secondary" noWrap>{p.row.brand}</Typography>
          </Box>
        </Stack>
      ),
    },
    { field: 'categoryName', headerName: t('products.colCategory'), width: 140, valueFormatter: (v: string | null) => v ?? '—' },
    {
      field: 'retailPrice', headerName: t('products.colPrice'), width: 120, type: 'number',
      renderCell: (p) => (
        <Box sx={{ textAlign: 'right', lineHeight: 1.3 }} className="mono">
          <div style={{ fontWeight: 700 }}>{money(p.row.price)}</div>
          {p.row.salePrice != null && <div style={{ fontSize: 12, color: '#9ca3af', textDecoration: 'line-through' }}>{money(p.row.retailPrice)}</div>}
        </Box>
      ),
    },
    {
      field: 'tiers', headerName: t('products.colWholesale'), width: 140,
      renderCell: (p) => (
        <Box sx={{ lineHeight: 1.3 }}>
          <Typography fontSize={13} className="mono">{t('products.fromPrice', { price: money(p.row.wholesaleFromPrice) })}</Typography>
          <Typography fontSize={11.5} color="text.secondary">{t('products.perBoxMoq', { units: p.row.unitsPerBox, moq: p.row.moq })}</Typography>
        </Box>
      ),
    },
    {
      field: 'stock', headerName: t('products.colStock'), width: 105, type: 'number',
      renderCell: (p) => (
        <Chip size="small" label={t('products.stockPcs', { count: p.value })} variant="outlined"
          color={p.row.stock === 0 ? 'error' : p.row.stock < 20 ? 'warning' : 'default'} />
      ),
    },
    {
      field: 'active', headerName: t('products.colVisible'), width: 90,
      renderCell: (p) => <Switch size="small" checked={p.row.active} onChange={() => void toggleActive(p.row)} onClick={(e) => e.stopPropagation()} inputProps={{ 'aria-label': t('products.visibleInShop') }} />,
    },
    {
      field: 'actions', headerName: '', width: 100, sortable: false, align: 'right',
      renderCell: (p) => (
        <Stack direction="row">
          <Tooltip title={t('common.edit')}><IconButton size="small" onClick={() => setEditing(p.row)}><EditOutlined fontSize="small" /></IconButton></Tooltip>
          <Tooltip title={t('common.delete')}><IconButton size="small" onClick={() => setDeleting(p.row)}><DeleteOutlineOutlined fontSize="small" /></IconButton></Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flex: 1 }}>
          <TextField size="small" placeholder={t('products.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 240, bgcolor: '#fff' }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> }} />
          <FormControl size="small" sx={{ minWidth: 170, bgcolor: '#fff' }}>
            <InputLabel>{t('products.category')}</InputLabel>
            <Select label={t('products.category')} value={categoryId} onChange={(e) => setCategoryId(e.target.value as number | '')}>
              <MenuItem value="">{t('products.allCategories')}</MenuItem>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140, bgcolor: '#fff' }}>
            <InputLabel>{t('products.visibility')}</InputLabel>
            <Select label={t('products.visibility')} value={active} onChange={(e) => setActive(e.target.value as typeof active)}>
              <MenuItem value="">{t('common.all')}</MenuItem>
              <MenuItem value="true">{t('products.visible')}</MenuItem>
              <MenuItem value="false">{t('products.hidden')}</MenuItem>
            </Select>
          </FormControl>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/admin/products/new" variant="outlined" color="inherit" startIcon={<PlaylistAddOutlined />} sx={{ bgcolor: '#fff' }}>{t('products.bulkAdd')}</Button>
          <Button variant="contained" startIcon={<AddOutlined />} onClick={() => setEditing(null)}>{t('products.newProduct')}</Button>
        </Stack>
      </Stack>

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
          onRowDoubleClick={(p) => setEditing(p.row)}
          getRowHeight={() => 64}
          autoHeight
          sx={{ border: 'none', '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' } }}
          localeText={{ noRowsLabel: t('products.noProducts') }}
        />
      </Card>

      <ProductFormDialog
        open={editing !== undefined}
        product={editing ?? null}
        categories={categories}
        onClose={() => setEditing(undefined)}
        onSaved={(p) => (editing ? replace(p) : void load())}
      />
      <ConfirmDialog
        open={!!deleting}
        title={t('products.deleteTitle')}
        text={deleting ? t('products.deleteText', { name: deleting.name }) : ''}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        danger
        busy={busyDelete}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </Stack>
  );
}
