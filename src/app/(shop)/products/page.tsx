'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid2';
import InputLabel from '@mui/material/InputLabel';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { useTranslations } from 'next-intl';
import ProductCard from '@/components/shop/ProductCard';
import ProductGridSkeleton from '@/components/shop/ProductGridSkeleton';
import EmptyState from '@/components/shop/EmptyState';
import { shopApi, type ProductQuery } from '@/lib/api/public';
import type { Category, Page, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';

const PAGE_SIZE = 12;

function ProductsView() {
  const t = useTranslations('products');
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const mode = useCart((s) => s.mode);

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [data, setData] = useState<Page<Product> | null>(null);
  const [error, setError] = useState(false);
  const [drawer, setDrawer] = useState(false);

  const query: ProductQuery = useMemo(() => ({
    category: params.get('category') || undefined,
    brand: params.get('brand') || undefined,
    search: params.get('search') || undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    sort: (params.get('sort') as ProductQuery['sort']) || 'newest',
    page: Math.max(0, Number(params.get('page') || '1') - 1),
    size: PAGE_SIZE,
    mode,
  }), [params, mode]);

  const [minPrice, setMinPrice] = useState(params.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? '');

  useEffect(() => {
    shopApi.categories().then(setCategories).catch(() => undefined);
    shopApi.brands().then(setBrands).catch(() => undefined);
  }, []);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(false);
    shopApi.products(query).then((d) => alive && setData(d)).catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [query]);

  const update = useCallback((changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }, [params, pathname, router]);

  const activeCategory = categories.find((c) => c.slug === query.category);
  const hasFilters = !!(query.category || query.brand || query.search || query.minPrice || query.maxPrice);

  const filters = (
    <Stack spacing={3}>
      <Box>
        <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>{t('category')}</Typography>
        <List dense disablePadding>
          <ListItemButton selected={!query.category} onClick={() => update({ category: undefined })} sx={{ borderRadius: 2 }}>
            <ListItemText primary={t('allCategories')} />
          </ListItemButton>
          {categories.map((c) => (
            <ListItemButton key={c.id} selected={query.category === c.slug} onClick={() => update({ category: c.slug })} sx={{ borderRadius: 2 }}>
              <ListItemText primary={c.name} />
              <Typography fontSize={12} color="text.secondary">{c.productCount}</Typography>
            </ListItemButton>
          ))}
        </List>
      </Box>
      <FormControl size="small" fullWidth>
        <InputLabel>{t('brand')}</InputLabel>
        <Select label={t('brand')} value={query.brand ?? ''} onChange={(e) => update({ brand: e.target.value || undefined })}>
          <MenuItem value="">{t('allBrands')}</MenuItem>
          {brands.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
        </Select>
      </FormControl>
      <Box>
        <Typography fontWeight={700} fontSize={14} sx={{ mb: 1 }}>{t('price')}</Typography>
        <Stack direction="row" spacing={1}>
          <TextField size="small" label={t('min')} value={minPrice} inputProps={{ inputMode: 'decimal' }}
            onChange={(e) => setMinPrice(e.target.value.replace(/[^\d.]/g, ''))} />
          <TextField size="small" label={t('max')} value={maxPrice} inputProps={{ inputMode: 'decimal' }}
            onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d.]/g, ''))} />
        </Stack>
        <Button fullWidth variant="outlined" sx={{ mt: 1 }}
          onClick={() => { update({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined }); setDrawer(false); }}>
          {t('apply')}
        </Button>
      </Box>
      {hasFilters && (
        <Button color="inherit" onClick={() => { setMinPrice(''); setMaxPrice(''); router.push(pathname); setDrawer(false); }}>
          {t('clearFilters')}
        </Button>
      )}
    </Stack>
  );

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} fontSize={{ xs: 24, md: 32 }}>
            {activeCategory?.name ?? t('title')}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
            {data && <Typography color="text.secondary" fontSize={14}>{t('results', { count: data.totalElements })}</Typography>}
            {query.search && <Chip size="small" label={`“${query.search}”`} onDelete={() => update({ search: undefined })} />}
            {query.brand && <Chip size="small" label={query.brand} onDelete={() => update({ brand: undefined })} />}
          </Stack>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" color="inherit" startIcon={<TuneOutlined />} onClick={() => setDrawer(true)}
            sx={{ display: { md: 'none' } }}>
            {t('filters')}
          </Button>
          <FormControl size="small" sx={{ minWidth: 190 }}>
            <InputLabel>{t('sort')}</InputLabel>
            <Select label={t('sort')} value={query.sort} onChange={(e) => update({ sort: e.target.value })}>
              <MenuItem value="newest">{t('sortNewest')}</MenuItem>
              <MenuItem value="price_asc">{t('sortPriceAsc')}</MenuItem>
              <MenuItem value="price_desc">{t('sortPriceDesc')}</MenuItem>
              <MenuItem value="name">{t('sortName')}</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ md: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Box sx={{ position: 'sticky', top: 90 }}>{filters}</Box>
        </Grid>
        <Grid size={{ xs: 12, md: 9 }}>
          {error ? (
            <EmptyState icon={<SearchOffOutlined />} title={t('empty')}
              action={<Button variant="contained" onClick={() => router.refresh()}>↻</Button>} />
          ) : data === null ? (
            <ProductGridSkeleton count={9} />
          ) : data.content.length === 0 ? (
            <EmptyState icon={<SearchOffOutlined />} title={t('empty')} text={t('emptyHint')}
              action={hasFilters && <Button variant="contained" onClick={() => router.push(pathname)}>{t('clearFilters')}</Button>} />
          ) : (
            <>
              <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
                {data.content.map((p) => (
                  <Grid key={p.id} size={{ xs: 6, sm: 4 }}>
                    <ProductCard product={p} />
                  </Grid>
                ))}
              </Grid>
              {data.totalPages > 1 && (
                <Stack alignItems="center" sx={{ mt: 4 }}>
                  <Pagination
                    color="primary"
                    count={data.totalPages}
                    page={data.page + 1}
                    onChange={(_, p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  />
                </Stack>
              )}
            </>
          )}
        </Grid>
      </Grid>

      <Drawer anchor="bottom" open={drawer} onClose={() => setDrawer(false)}
        PaperProps={{ sx: { borderTopLeftRadius: 20, borderTopRightRadius: 20, p: 3, maxHeight: '85vh' } }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>{t('filters')}</Typography>
        {filters}
      </Drawer>
    </Container>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<Container maxWidth="lg" sx={{ py: 4 }}><ProductGridSkeleton count={8} /></Container>}>
      <ProductsView />
    </Suspense>
  );
}
