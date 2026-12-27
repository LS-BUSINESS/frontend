'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import { useTranslations } from 'next-intl';
import EmptyState from '@/components/shop/EmptyState';
import ProductImage from '@/components/shop/ProductImage';
import QuantityPicker from '@/components/shop/QuantityPicker';
import { useCartQuote, usePriceErrorText } from '@/components/shop/useCartQuote';
import OrderSummary from '@/components/shop/OrderSummary';
import PageTitle from '@/components/shop/ui/PageTitle';
import { cartLineKey, useCart, useCartHydrated } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import ProductGridSkeleton from '@/components/shop/ProductGridSkeleton';
import type { Mode } from '@/lib/api/types';
import { money } from '@/lib/format';
import { SHOP } from '@/theme/shop';

function CartModeSection({ sectionMode }: { sectionMode: Mode }) {
  const t = useTranslations();
  const router = useRouter();
  const buyEnabled = useShopInfo().buyEnabled !== false;
  const { quote, loading, failed, retry, lines } = useCartQuote(350, sectionMode);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const setMode = useCart((s) => s.setMode);
  const errText = usePriceErrorText();
  const [open, setOpen] = useState(false);

  const label = sectionMode === 'WHOLESALE' ? t('mode.wholesale') : t('mode.retail');
  const priced = new Map((quote?.items ?? []).map((l) => [cartLineKey(l.productId, l.variantId), l]));

  return (
    <Card sx={{ overflow: 'hidden', borderRadius: SHOP.radius.lg, borderColor: SHOP.line }}>
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          cursor: 'pointer',
          userSelect: 'none',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Typography variant="h6" fontWeight={800}>{label}</Typography>
          <Chip size="small" label={t('common.items', { count: lines.length })} sx={{ fontWeight: 700 }} />
        </Stack>
        <Stack direction="row" spacing={1.5} alignItems="center">
          {quote && (
            <Typography className="mono" fontWeight={800} fontSize={16}>
              {money(quote.total)}
            </Typography>
          )}
          <ExpandMoreOutlined
            sx={{
              color: 'text.secondary',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </Stack>
      </Box>

      <Collapse in={open}>
        <Divider />
        <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
          {lines.length === 0 ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
              <Typography color="text.secondary" fontSize={14}>{t('cart.empty')}</Typography>
              <Button
                component={Link}
                href="/products"
                size="small"
                variant="outlined"
                onClick={() => setMode(sectionMode)}
              >
                {t('common.shopNow')}
              </Button>
            </Stack>
          ) : (
            <>
              {failed && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} action={<Button color="inherit" onClick={retry}>{t('common.retry')}</Button>}>
                  {t('common.error')}
                </Alert>
              )}

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Box sx={lines.length > 4 ? { maxHeight: 560, overflowY: 'auto', pr: 0.75 } : undefined}>
                    <Stack spacing={1.5}>
                    {lines.map((line) => {
                      const lineKey = cartLineKey(line.productId, line.variantId);
                      const p = priced.get(lineKey);
                      const variantLabel = p?.variantName ?? line.variantName;
                      const maxQty = p ? (p.unit === 'box' ? Math.floor(p.stock / Math.max(1, p.unitsPerBox)) : p.stock) : undefined;
                      return (
                        <Card key={lineKey} variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, boxShadow: 'none', borderRadius: SHOP.radius.md, borderColor: p?.errors.length ? 'warning.main' : SHOP.line }}>
                          <Stack direction="row" spacing={2}>
                            <Box component={Link} href={`/products/${line.productId}`} sx={{ width: { xs: 76, sm: 96 }, flexShrink: 0 }}>
                              <ProductImage src={p?.image ?? line.image} alt={line.name} brand={line.brand} radius={2.5} />
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Stack direction="row" justifyContent="space-between" spacing={1}>
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography fontSize={12.5} color="text.secondary" fontWeight={600}>{line.brand}</Typography>
                                  <Typography component={Link} href={`/products/${line.productId}`} fontWeight={700} sx={{
                                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.35,
                                  }}>
                                    {p?.name ?? line.name}
                                  </Typography>
                                  {variantLabel && (
                                    <Chip
                                      size="small"
                                      label={variantLabel}
                                      sx={{ mt: 0.5, height: 22, fontSize: 11.5, fontWeight: 600, bgcolor: SHOP.tint, color: 'primary.dark' }}
                                    />
                                  )}
                                </Box>
                                <Tooltip title={t('cart.remove')}>
                                  <IconButton size="small" onClick={() => remove(line.productId, sectionMode, line.variantId)} aria-label={t('cart.remove')}>
                                    <DeleteOutlineOutlined fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>

                              {p ? (
                                <Typography fontSize={13} color="text.secondary" className="mono" sx={{ mt: 0.5 }}>
                                  {money(p.unitPrice)} {p.unit === 'box' ? t('product.perBox') : t('product.perPiece')}
                                  {p.unitPrice < p.baseUnitPrice && (
                                    <Box component="span" sx={{ textDecoration: 'line-through', ml: 1, opacity: 0.6 }}>{money(p.baseUnitPrice)}</Box>
                                  )}
                                  {p.unit === 'box' && ` · ${t('product.unitsPerBox', { n: p.unitsPerBox })}`}
                                </Typography>
                              ) : (
                                <Skeleton width={140} />
                              )}

                              {p?.tierLabel && (
                                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5, color: 'success.main' }}>
                                  <LocalOfferOutlined sx={{ fontSize: 15 }} />
                                  <Typography fontSize={12.5} fontWeight={600}>{p.tierLabel}</Typography>
                                </Stack>
                              )}

                              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }} spacing={1}>
                                <QuantityPicker
                                  size="small"
                                  value={line.qty}
                                  onChange={(v) => setQty(line.productId, v, sectionMode, line.variantId)}
                                  min={1}
                                  max={maxQty && maxQty > 0 ? Math.max(maxQty, line.qty) : undefined}
                                />
                                <Typography className="mono" fontWeight={800} fontSize={17}>
                                  {p ? money(p.lineTotal) : '—'}
                                </Typography>
                              </Stack>

                              {p?.nextTier && (
                                <Typography fontSize={12.5} sx={{ mt: 1, color: '#c2410c' }}>
                                  {t('cart.nextTier', { min: p.nextTier.minBoxes, price: money(p.nextTier.unitPrice) })}
                                </Typography>
                              )}
                              {p?.errors.map((e) => (
                                <Stack key={e.code} direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1, color: 'warning.dark' }}>
                                  <ErrorOutlineOutlined sx={{ fontSize: 16 }} />
                                  <Typography fontSize={13} fontWeight={600}>{errText(e)}</Typography>
                                  {e.code === 'BELOW_MOQ' && typeof e.params?.moq === 'number' && (
                                    <Button size="small" onClick={() => setQty(line.productId, e.params!.moq as number, sectionMode, line.variantId)} sx={{ ml: 'auto' }}>
                                      {e.params.moq} {t('common.box')}
                                    </Button>
                                  )}
                                  {(e.code === 'NOT_FOUND' || e.code === 'UNAVAILABLE') && (
                                    <Button size="small" color="inherit" onClick={() => remove(line.productId, sectionMode, line.variantId)} sx={{ ml: 'auto' }}>
                                      {t('cart.remove')}
                                    </Button>
                                  )}
                                </Stack>
                              ))}
                            </Box>
                          </Stack>
                        </Card>
                      );
                    })}
                    </Stack>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <OrderSummary quote={quote} loading={loading}>
                    {!buyEnabled && (
                      <Alert severity="info" sx={{ mt: 2, borderRadius: '12px' }}>
                        Ordering is temporarily paused by the store owner.
                      </Alert>
                    )}
                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      disabled={!buyEnabled || !quote || !quote.valid || loading}
                      endIcon={<ArrowForwardOutlined />}
                      sx={{ mt: 2 }}
                      onClick={() => {
                        setMode(sectionMode);
                        router.push('/checkout');
                      }}
                    >
                      {buyEnabled ? t('cart.checkout') : 'Ordering paused'}
                    </Button>
                  </OrderSummary>
                </Grid>
              </Grid>
            </>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}

export default function CartPage() {
  const t = useTranslations();
  const retailLines = useCart((s) => s.carts.RETAIL);
  const wholesaleLines = useCart((s) => s.carts.WHOLESALE);
  const hydrated = useCartHydrated();

  if (!hydrated) {
    return <Container maxWidth="lg" sx={{ py: 4 }}><ProductGridSkeleton count={4} /></Container>;
  }

  const totalItems = retailLines.length + wholesaleLines.length;
  if (totalItems === 0) {
    return (
      <Container maxWidth="md">
        <EmptyState icon={<ShoppingBagOutlined />} title={t('cart.empty')} text={t('cart.emptyHint')}
          action={<Button component={Link} href="/products" variant="contained">{t('common.shopNow')}</Button>} />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <PageTitle
        back={{ href: '/products', label: t('cart.continueShopping') }}
        title={t('cart.title')}
        subtitle={t('common.items', { count: totalItems })}
      />

      <Stack spacing={2.5}>
        <CartModeSection sectionMode="RETAIL" />
        <CartModeSection sectionMode="WHOLESALE" />
      </Stack>
    </Container>
  );
}
