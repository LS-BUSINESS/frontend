'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import AddShoppingCartOutlined from '@mui/icons-material/AddShoppingCartOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ProductImage from '@/components/shop/ProductImage';
import PriceBlock from '@/components/shop/PriceBlock';
import QuantityPicker from '@/components/shop/QuantityPicker';
import TierTable from '@/components/shop/TierTable';
import EmptyState from '@/components/shop/EmptyState';
import ModeToggle from '@/components/shop/ModeToggle';
import { shopApi } from '@/lib/api/public';
import type { Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { money } from '@/lib/format';

export default function ProductDetailPage() {
  const t = useTranslations();
  const { id } = useParams<{ id: string }>();
  const mode = useCart((s) => s.mode);
  const add = useCart((s) => s.add);
  const { enqueueSnackbar } = useSnackbar();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [image, setImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    shopApi.product(id).then(setProduct).catch(() => setProduct(null));
  }, [id]);

  const minQty = product && mode === 'WHOLESALE' ? product.moq : 1;
  useEffect(() => setQty(minQty), [minQty, mode]);

  if (product === undefined) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" sx={{ aspectRatio: '1 / 1', height: 'auto', borderRadius: 4 }} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton width="30%" /><Skeleton width="80%" height={48} /><Skeleton width="40%" height={40} />
            <Skeleton variant="rounded" height={160} sx={{ mt: 3 }} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (product === null) {
    return (
      <Container maxWidth="lg">
        <EmptyState icon={<SearchOffOutlined />} title={t('product.notFound')}
          action={<Button component={Link} href="/products" variant="contained">{t('common.products')}</Button>} />
      </Container>
    );
  }

  const wholesale = mode === 'WHOLESALE';
  const maxQty = wholesale ? Math.floor(product.stock / product.unitsPerBox) : product.stock;
  const available = maxQty >= minQty;
  const tier = wholesale
    ? product.tiers.find((x) => qty >= x.minBoxes && (x.maxBoxes == null || qty <= x.maxBoxes))
      ?? (product.tiers.length && qty > product.tiers[product.tiers.length - 1].minBoxes ? product.tiers[product.tiers.length - 1] : undefined)
    : undefined;
  const unitPrice = wholesale
    ? tier?.unitPrice ?? product.tiers[0]?.unitPrice ?? product.price * product.unitsPerBox
    : product.price;
  const images = product.images.length ? product.images : [null];

  const addToCart = () => {
    add(product, qty);
    enqueueSnackbar(t('common.added'), {
      variant: 'success',
      action: <Button component={Link} href="/cart" size="small" sx={{ color: '#fff' }}>{t('common.viewCart')}</Button>,
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 14 }}>
        <Link href="/">{t('common.home')}</Link>
        <Link href="/products">{t('common.products')}</Link>
        {product.categorySlug && <Link href={`/products?category=${product.categorySlug}`}>{product.categoryName}</Link>}
      </Breadcrumbs>

      <Grid container spacing={{ xs: 3, md: 6 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ProductImage src={images[image]} alt={product.name} brand={product.brand} radius={4} />
          {images.length > 1 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} className="scroll-x">
              {images.map((src, i) => (
                <Box key={i} onClick={() => setImage(i)} sx={{
                  width: 72, flexShrink: 0, cursor: 'pointer', borderRadius: 2,
                  outline: i === image ? '2px solid #ff6d33' : '1px solid #ececf0', outlineOffset: 2,
                }}>
                  <ProductImage src={src} alt={`${product.name} ${i + 1}`} brand={product.brand} radius={2} />
                </Box>
              ))}
            </Stack>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Typography fontWeight={700} color="text.secondary" letterSpacing={0.5}>{product.brand}</Typography>
          <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: 24, md: 32 }, mt: 0.5, mb: 2 }}>
            {product.name}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
            {product.categoryName && <Chip size="small" label={product.categoryName} variant="outlined" />}
            {wholesale && <Chip size="small" icon={<Inventory2Outlined />} label={t('product.unitsPerBox', { n: product.unitsPerBox })} />}
            {wholesale && <Chip size="small" label={t('product.moqBadge', { n: product.moq })} sx={{ bgcolor: '#191a1f', color: '#fff' }} />}
            {!available && <Chip size="small" color="default" label={t('common.outOfStock')} />}
          </Stack>

          <PriceBlock product={product} mode={mode} size="lg" />

          <Box sx={{ my: 2.5 }}>
            <ModeToggle />
          </Box>

          {wholesale && (
            <Box sx={{ mb: 2.5 }}>
              <TierTable tiers={product.tiers} unitsPerBox={product.unitsPerBox} activeQty={qty} />
            </Box>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <Box>
              <Typography fontSize={13} color="text.secondary" sx={{ mb: 0.5 }}>
                {wholesale ? t('product.quantityBoxes') : t('product.quantity')}
              </Typography>
              <QuantityPicker value={qty} onChange={setQty} min={minQty} max={Math.max(minQty, maxQty)} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography fontSize={13} color="text.secondary">{t('product.lineTotal')}</Typography>
              <Typography className="mono" fontWeight={800} fontSize={22}>{money(unitPrice * qty)}</Typography>
            </Box>
          </Stack>
          {wholesale && (
            <Typography fontSize={13} color="text.secondary" sx={{ mt: 1 }}>
              {t('product.minQtyHint', { n: product.moq })}
            </Typography>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
            <Button fullWidth size="large" variant="contained" startIcon={<AddShoppingCartOutlined />} disabled={!available} onClick={addToCart}>
              {available ? t('common.addToCart') : t('common.outOfStock')}
            </Button>
            <Button fullWidth size="large" variant="outlined" color="inherit" component={Link} href="/cart" startIcon={<ShoppingBagOutlined />}>
              {t('common.viewCart')}
            </Button>
          </Stack>
          {available && maxQty < 20 && (
            <Typography fontSize={13} color="warning.main" sx={{ mt: 1 }}>
              {t('product.stockLeft', { n: wholesale ? `${maxQty} ${t('common.box')}` : `${maxQty} ${t('common.pcs')}` })}
            </Typography>
          )}

          <Divider sx={{ my: 4 }} />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab label={t('product.description')} />
            <Tab label={t('product.howToUse')} />
          </Tabs>
          <Typography sx={{ whiteSpace: 'pre-line', color: '#374151' }}>
            {(tab === 0 ? product.description : product.howToUse) || '—'}
          </Typography>
        </Grid>
      </Grid>
    </Container>
  );
}
