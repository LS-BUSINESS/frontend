'use client';

import { Suspense, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import Grid from '@mui/material/Grid2';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { useTranslations } from 'next-intl';
import EmptyState from '@/components/shop/EmptyState';
import ProductGrid from '@/components/shop/ProductGrid';
import ProductGridSkeleton, { type GridColumns } from '@/components/shop/ProductGridSkeleton';
import ProductFilters from '@/components/shop/products/ProductFilters';
import { PAGE_SIZE, useProductQuery } from '@/components/shop/products/useProductQuery';
import Panel from '@/components/shop/ui/Panel';
import PageTitle from '@/components/shop/ui/PageTitle';
import { useCategories } from '@/components/shop/useCategories';
import { shopApi } from '@/lib/api/public';
import { SHOP } from '@/theme/shop';

const COLUMNS: GridColumns = { xs: 6, sm: 4 };
const SORTS = ['newest', 'price_asc', 'price_desc', 'name'] as const;
const SORT_LABEL: Record<(typeof SORTS)[number], string> = { newest: 'sortNewest', price_asc: 'sortPriceAsc', price_desc: 'sortPriceDesc', name: 'sortName' };

function useBrands() {
  const [brands, setBrands] = useState<string[]>([]);
  useEffect(() => {
    shopApi.brands().then(setBrands).catch(() => undefined);
  }, []);
  return brands;
}

function ProductsView() {
  const t = useTranslations('products');
  const categories = useCategories() ?? [];
  const brands = useBrands();
  const { query, data, error, retry, update, clear, hasFilters } = useProductQuery();
  const [drawer, setDrawer] = useState(false);

  const activeCategory = categories.find((c) => c.slug === query.category);
  const filterProps = { query, categories, brands, update, clear, hasFilters };

  const chips = [
    query.search && { key: 'search', label: `“${query.search}”` },
    query.brand && { key: 'brand', label: query.brand },
    (query.minPrice || query.maxPrice) && { key: 'price', label: `$${query.minPrice ?? 0} – ${query.maxPrice ? `$${query.maxPrice}` : '∞'}` },
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  const removeChip = (key: string) => update(key === 'price' ? { minPrice: undefined, maxPrice: undefined } : { [key]: undefined });

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle
        title={activeCategory?.name ?? t('title')}
        subtitle={data ? t('results', { count: data.totalElements }) : '\u00a0'}
        actions={(
          <>
            <Button variant="outlined" color="inherit" startIcon={<TuneOutlined />} onClick={() => setDrawer(true)}
              sx={{ display: { md: 'none' }, borderRadius: SHOP.radius.pill, bgcolor: '#fff' }}>
              {t('filters')}
            </Button>
            <TextField select size="small" value={query.sort} onChange={(e) => update({ sort: e.target.value })}
              label={t('sort')} sx={{ minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: SHOP.radius.pill, bgcolor: '#fff' } }}>
              {SORTS.map((s) => <MenuItem key={s} value={s}>{t(SORT_LABEL[s])}</MenuItem>)}
            </TextField>
          </>
        )}
      />

      {chips.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: -1.5, mb: 3 }}>
          {chips.map((c) => (
            <Chip key={c.key} label={c.label} onDelete={() => removeChip(c.key)} sx={{ bgcolor: '#fff', border: `1px solid ${SHOP.line}`, borderRadius: SHOP.radius.pill }} />
          ))}
        </Stack>
      )}

      <Grid container spacing={3}>
        <Grid size={{ md: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
          <Panel sx={{ position: 'sticky', top: 170 }}><ProductFilters {...filterProps} /></Panel>
        </Grid>
        <Grid size={{ xs: 12, md: 9 }}>
          {error ? (
            <EmptyState icon={<SearchOffOutlined />} title={t('empty')}
              action={<Button variant="contained" onClick={retry}>↻</Button>} />
          ) : data && data.content.length === 0 ? (
            <EmptyState icon={<SearchOffOutlined />} title={t('empty')} text={t('emptyHint')}
              action={hasFilters && <Button variant="contained" onClick={clear}>{t('clearFilters')}</Button>} />
          ) : (
            <>
              <ProductGrid products={data?.content ?? null} columns={COLUMNS} skeletonCount={9} />
              {data && data.totalElements > 0 && (
                <Stack alignItems="center" spacing={1} sx={{ mt: 5 }}>
                  <Pagination
                    color="primary"
                    shape="rounded"
                    showFirstButton
                    showLastButton
                    count={Math.max(1, data.totalPages)}
                    page={data.page + 1}
                    onChange={(_, p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    sx={{ '& .MuiPaginationItem-root': { borderRadius: SHOP.radius.sm, fontWeight: 600 } }}
                  />
                  <Typography fontSize={12.5} color={SHOP.muted} className="mono">
                    {data.page * PAGE_SIZE + 1}–{Math.min((data.page + 1) * PAGE_SIZE, data.totalElements)} / {data.totalElements}
                  </Typography>
                </Stack>
              )}
            </>
          )}
        </Grid>
      </Grid>

      <Drawer anchor="bottom" open={drawer} onClose={() => setDrawer(false)}
        PaperProps={{ sx: { borderTopLeftRadius: SHOP.radius.lg, borderTopRightRadius: SHOP.radius.lg, p: 3, maxHeight: '85vh' } }}>
        <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: SHOP.line, mx: 'auto', mb: 2 }} />
        <Typography fontWeight={800} fontSize={18} sx={{ mb: 2 }}>{t('filters')}</Typography>
        <ProductFilters {...filterProps} onDone={() => setDrawer(false)} />
      </Drawer>
    </Container>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<Container maxWidth="lg" sx={{ py: 4 }}><ProductGridSkeleton count={9} /></Container>}>
      <ProductsView />
    </Suspense>
  );
}
