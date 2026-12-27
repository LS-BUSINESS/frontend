'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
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
import type { Product, ProductVariant } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { money } from '@/lib/format';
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
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);

  const variants = product?.variants ?? [];
  useEffect(() => {
    if (!product?.variants?.length) {
      setSelectedVariantId(null);
      return;
    }
    const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    setSelectedVariantId(firstAvailable.id);
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedVariant: ProductVariant | null =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0] ?? null;

  const hasSizes = variants.some((v) => !!(v.size && v.size.trim()));
  const uniqueNames = Array.from(new Set(variants.map((v) => v.name)));
  const selectedName = selectedVariant?.name ?? uniqueNames[0] ?? '';
  const sizesForName = variants.filter((v) => v.name === selectedName);

  const selectByName = (name: string) => {
    const group = variants.filter((v) => v.name === name);
    if (!group.length) return;
    const sameSize = selectedVariant?.size
      ? group.find((v) => v.size === selectedVariant.size && v.stock > 0) ?? group.find((v) => v.size === selectedVariant.size)
      : undefined;
    const pick = sameSize ?? group.find((v) => v.stock > 0) ?? group[0];
    setSelectedVariantId(pick.id);
  };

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
            <Stack spacing={2.5} sx={{ position: { md: 'sticky' }, top: 170 }}>
              <ProductGallery product={product} />

              {variants.length > 0 && (
                <Panel>
                  {hasSizes ? (
                    <Stack spacing={1.75}>
                      <Box>
                        <Typography fontSize={13} fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
                          {t('product.variant')}:{' '}
                          <Box component="span" sx={{ color: SHOP.ink }}>{selectedName}</Box>
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {uniqueNames.map((name) => {
                            const group = variants.filter((v) => v.name === name);
                            const active = selectedName === name;
                            const allOut = group.every((v) => v.stock <= 0);
                            return (
                              <Chip
                                key={name}
                                clickable
                                onClick={() => selectByName(name)}
                                label={allOut ? `${name} (${t('product.variantOut')})` : name}
                                variant={active ? 'filled' : 'outlined'}
                                sx={{
                                  borderRadius: SHOP.radius.sm,
                                  fontWeight: active ? 700 : 500,
                                  opacity: allOut && !active ? 0.55 : 1,
                                  ...(active
                                    ? { bgcolor: 'primary.main', color: '#fff', borderColor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }
                                    : { bgcolor: '#fff', borderColor: SHOP.line, color: SHOP.ink }),
                                }}
                              />
                            );
                          })}
                        </Stack>
                      </Box>

                      {sizesForName.some((v) => v.size && v.size.trim()) && (
                        <Box>
                          <Typography fontSize={13} fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
                            {t('product.variantSize')}:{' '}
                            <Box component="span" sx={{ color: SHOP.ink }}>{selectedVariant?.size || '—'}</Box>
                          </Typography>
                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                            {sizesForName.map((v) => {
                              const active = selectedVariant?.id === v.id;
                              const out = v.stock <= 0;
                              const showPrice = !wholesale && v.retailPrice != null && v.price !== product.price;
                              const baseLabel = v.size?.trim() || v.name;
                              return (
                                <Chip
                                  key={v.id}
                                  clickable
                                  onClick={() => setSelectedVariantId(v.id)}
                                  label={
                                    showPrice
                                      ? `${baseLabel} · ${money(v.price)}${out ? ` (${t('product.variantOut')})` : ''}`
                                      : `${baseLabel}${out ? ` (${t('product.variantOut')})` : ''}`
                                  }
                                  variant={active ? 'filled' : 'outlined'}
                                  sx={{
                                    borderRadius: SHOP.radius.sm,
                                    fontWeight: active ? 700 : 500,
                                    opacity: out && !active ? 0.55 : 1,
                                    ...(active
                                      ? { bgcolor: 'primary.main', color: '#fff', borderColor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }
                                      : { bgcolor: '#fff', borderColor: SHOP.line, color: SHOP.ink }),
                                  }}
                                />
                              );
                            })}
                          </Stack>
                        </Box>
                      )}
                    </Stack>
                  ) : (
                    <Box>
                      <Typography fontSize={13} fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
                        {t('product.variant')}:{' '}
                        <Box component="span" sx={{ color: SHOP.ink }}>{selectedVariant?.name}</Box>
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {variants.map((v) => {
                          const active = selectedVariant?.id === v.id;
                          const out = v.stock <= 0;
                          const showPrice = !wholesale && v.retailPrice != null && v.price !== product.price;
                          return (
                            <Chip
                              key={v.id}
                              clickable
                              onClick={() => setSelectedVariantId(v.id)}
                              label={
                                showPrice
                                  ? `${v.name} · ${money(v.price)}${out ? ` (${t('product.variantOut')})` : ''}`
                                  : `${v.name}${out ? ` (${t('product.variantOut')})` : ''}`
                              }
                              variant={active ? 'filled' : 'outlined'}
                              sx={{
                                borderRadius: SHOP.radius.sm,
                                fontWeight: active ? 700 : 500,
                                opacity: out && !active ? 0.55 : 1,
                                ...(active
                                  ? { bgcolor: 'primary.main', color: '#fff', borderColor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }
                                  : { bgcolor: '#fff', borderColor: SHOP.line, color: SHOP.ink }),
                              }}
                            />
                          );
                        })}
                      </Stack>
                    </Box>
                  )}
                </Panel>
              )}
            </Stack>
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

              <PriceBlock product={product} mode={mode} size="lg" variant={selectedVariant} />

              <Box><ModeToggle /></Box>
              <PurchasePanel product={product} variant={selectedVariant} />
              <Details product={product} />
            </Stack>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
