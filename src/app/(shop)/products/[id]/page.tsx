'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { useTranslations } from 'next-intl';
import EmptyState from '@/components/shop/EmptyState';
import ModeToggle from '@/components/shop/ModeToggle';
import PriceBlock from '@/components/shop/PriceBlock';
import ProductGallery from '@/components/shop/product/ProductGallery';
import PurchasePanel from '@/components/shop/product/PurchasePanel';
import Panel from '@/components/shop/ui/Panel';
import { shopApi } from '@/lib/api/public';
import type { Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { SHOP } from '@/theme/shop';

/** `undefined` while loading, `null` when not found. */
function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  useEffect(() => {
    setProduct(undefined);
    shopApi.product(id).then(setProduct).catch(() => setProduct(null));
  }, [id]);
  return product;
}

function DetailSkeleton() {
  return (
    <Grid container spacing={{ xs: 3, md: 6 }}>
      <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" sx={{ aspectRatio: '1 / 1', height: 'auto', borderRadius: SHOP.radius.lg }} /></Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Skeleton width="25%" /><Skeleton width="85%" height={52} /><Skeleton width="40%" height={44} />
        <Skeleton variant="rounded" height={180} sx={{ mt: 3, borderRadius: SHOP.radius.lg }} />
      </Grid>
    </Grid>
  );
}

function Details({ product }: { product: Product }) {
  const t = useTranslations('product');
  const [tab, setTab] = useState(0);
  return (
    <Panel sx={{ p: 0, overflow: 'hidden' }}>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: { xs: 2, md: 3 }, borderBottom: `1px solid ${SHOP.line}`, '& .MuiTab-root': { px: 0, mr: 3, minWidth: 0, fontWeight: 650 } }}>
        <Tab label={t('description')} />
        <Tab label={t('howToUse')} />
      </Tabs>
      <Typography sx={{ p: { xs: 2, md: 3 }, whiteSpace: 'pre-line', color: '#3f3a36', lineHeight: 1.75, fontSize: 15 }}>
        {(tab === 0 ? product.description : product.howToUse) || '—'}
      </Typography>
    </Panel>
  );
}

export default function ProductDetailPage() {
  const t = useTranslations();
  const { id } = useParams<{ id: string }>();
  const mode = useCart((s) => s.mode);
  const product = useProduct(id);
  const wholesale = mode === 'WHOLESALE';

  if (product === null) {
    return (
      <Container maxWidth="lg">
        <EmptyState icon={<SearchOffOutlined />} title={t('product.notFound')}
          action={<Button component={Link} href="/products" variant="contained">{t('common.products')}</Button>} />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      <Breadcrumbs sx={{ mb: { xs: 2, md: 3 }, fontSize: 13.5, color: SHOP.muted, '& a:hover': { color: SHOP.ink } }}>
        <Link href="/">{t('common.home')}</Link>
        <Link href="/products">{t('common.products')}</Link>
        {product?.categorySlug && <Link href={`/products?category=${product.categorySlug}`}>{product.categoryName}</Link>}
      </Breadcrumbs>

      {product === undefined ? <DetailSkeleton /> : (
        <Grid container spacing={{ xs: 3, md: 6 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: { md: 'sticky' }, top: 170 }}><ProductGallery product={product} /></Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={2.5}>
              <Box>
                <Typography fontSize={12.5} fontWeight={700} letterSpacing="0.08em" textTransform="uppercase" color="primary.main">
                  {product.brand}
                </Typography>
                <Typography component="h1" fontWeight={800} letterSpacing="-0.025em" lineHeight={1.2} sx={{ fontSize: { xs: 24, md: 32 }, mt: 0.75 }}>
                  {product.name}
                </Typography>
                {product.categoryName && (
                  <Typography fontSize={13.5} color={SHOP.muted} sx={{ mt: 1 }}>
                    {product.categoryName}{wholesale ? ` · ${t('product.unitsPerBox', { n: product.unitsPerBox })}` : ''}
                  </Typography>
                )}
              </Box>

              <PriceBlock product={product} mode={mode} size="lg" />
              <Box><ModeToggle /></Box>
              <PurchasePanel product={product} />
              <Details product={product} />
            </Stack>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
