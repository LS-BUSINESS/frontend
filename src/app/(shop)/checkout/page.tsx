'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import TimerOutlined from '@mui/icons-material/TimerOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import EmptyState from '@/components/shop/EmptyState';
import OrderSummary from '@/components/shop/OrderSummary';
import PageTitle from '@/components/shop/ui/PageTitle';
import ProductGridSkeleton from '@/components/shop/ProductGridSkeleton';
import { useCartQuote } from '@/components/shop/useCartQuote';
import { shopApi } from '@/lib/api/public';
import { toApiError } from '@/lib/api/client';
import { toCartRequest, useCart, useCartHydrated } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import { money } from '@/lib/format';
import { SHOP } from '@/theme/shop';

const CUSTOMER_KEY = 'shop_customer';

function savedCustomer(): { customerName: string; phone: string } {
  if (typeof window === 'undefined') return { customerName: '', phone: '' };
  try {
    const v = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}');
    return { customerName: v.customerName ?? '', phone: v.phone ?? '' };
  } catch {
    return { customerName: '', phone: '' };
  }
}

export default function CheckoutPage() {
  const t = useTranslations();
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const shop = useShopInfo();
  const hydrated = useCartHydrated();
  const { quote, loading, failed, mode, lines } = useCartQuote(0);
  const clear = useCart((s) => s.clear);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const schema = useMemo(() => z.object({
    customerName: z.string().trim().min(2, t('checkout.nameError')).max(100, t('checkout.nameError')),
    phone: z.string().trim().regex(/^\+?[0-9 ()-]{8,20}$/, t('checkout.phoneError')),
    note: z.string().trim().max(500).optional(),
  }), [t]);
  type FormValues = z.infer<typeof schema>;

  const { control, handleSubmit, formState: { isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...savedCustomer(), note: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      const res = await shopApi.createOrder({
        mode,
        customerName: values.customerName,
        phone: values.phone,
        note: values.note || undefined,
        items: toCartRequest(lines),
      });
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ customerName: values.customerName, phone: values.phone }));
      router.replace(`/pay/${encodeURIComponent(res.orderNumber)}?t=${encodeURIComponent(res.accessToken)}`);
      // the cart is cleared once the order exists; the pay page holds the order from here on
      clear(mode);
    } catch (err) {
      const e = toApiError(err);
      const msg = e.code === 'OUT_OF_STOCK' ? t('checkout.outOfStock')
        : e.code === 'CART_INVALID' || e.code === 'PRICE_CHECK_FAILED' ? t('checkout.cartInvalid')
          : e.message;
      setSubmitError(msg);
      enqueueSnackbar(msg, { variant: 'error' });
    }
  };

  if (!hydrated) {
    return <Container maxWidth="lg" sx={{ py: 4 }}><ProductGridSkeleton count={4} /></Container>;
  }

  if (lines.length === 0 && !isSubmitting) {
    return (
      <Container maxWidth="md">
        <EmptyState icon={<ShoppingBagOutlined />} title={t('cart.empty')} text={t('cart.emptyHint')}
          action={<Button component={Link} href="/products" variant="contained">{t('common.shopNow')}</Button>} />
      </Container>
    );
  }

  const canSubmit = !!quote && quote.valid && !loading && !failed;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <PageTitle back={{ href: '/cart', label: t('cart.title') }} title={t('checkout.title')} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: SHOP.radius.lg, borderColor: SHOP.line }}>
            <Stack spacing={2.5}>
              <Controller name="customerName" control={control} render={({ field, fieldState }) => (
                <TextField {...field} label={t('checkout.name')} autoComplete="name" required fullWidth
                  error={!!fieldState.error} helperText={fieldState.error?.message}
                  InputProps={{ startAdornment: <InputAdornment position="start"><PersonOutlineOutlined /></InputAdornment> }} />
              )} />
              <Controller name="phone" control={control} render={({ field, fieldState }) => (
                <TextField {...field} label={t('checkout.phone')} autoComplete="tel" type="tel" required fullWidth
                  placeholder="012 345 678" inputProps={{ inputMode: 'tel' }}
                  error={!!fieldState.error} helperText={fieldState.error?.message}
                  InputProps={{ startAdornment: <InputAdornment position="start"><PhoneOutlined /></InputAdornment> }} />
              )} />
              <Controller name="note" control={control} render={({ field, fieldState }) => (
                <TextField {...field} label={t('checkout.note')} placeholder={t('checkout.notePlaceholder')} multiline minRows={3} fullWidth
                  error={!!fieldState.error} helperText={fieldState.error?.message ?? `${field.value?.length ?? 0}/500`} />
              )} />

              <Stack spacing={1.25} sx={{ p: 2, borderRadius: SHOP.radius.md, bgcolor: SHOP.tint, border: `1px solid ${SHOP.tintStrong}` }}>
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <StorefrontOutlined sx={{ color: 'primary.main', fontSize: 20, mt: '2px' }} />
                  <Typography fontSize={14}>{t('checkout.pickupNote')}</Typography>
                </Stack>
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <TimerOutlined sx={{ color: 'primary.main', fontSize: 20, mt: '2px' }} />
                  <Typography fontSize={14}>{t('checkout.payNote', { minutes: shop.orderTtlMinutes })}</Typography>
                </Stack>
              </Stack>

              {shop.buyEnabled === false && (
                <Alert severity="info" sx={{ borderRadius: '14px' }}>
                  Ordering is temporarily paused by the store owner. Please check back soon.
                </Alert>
              )}
              {quote && !quote.valid && (
                <Alert severity="warning" sx={{ borderRadius: '14px' }}
                  action={<Button color="inherit" component={Link} href="/cart">{t('cart.title')}</Button>}>
                  {t('checkout.cartInvalid')}
                </Alert>
              )}
              {submitError && <Alert severity="error" sx={{ borderRadius: '14px' }}>{submitError}</Alert>}

              <Button type="submit" size="large" variant="contained" disabled={shop.buyEnabled === false || !canSubmit || isSubmitting} sx={{ borderRadius: SHOP.radius.pill }}
                startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : undefined}>
                {shop.buyEnabled === false ? 'Ordering paused' : isSubmitting ? t('checkout.creating') : quote ? `${t('checkout.continue')} · ${money(quote.total)}` : t('checkout.continue')}
              </Button>
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <OrderSummary quote={quote} loading={loading}>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {(quote?.items ?? []).map((l) => (
                <Stack key={`${l.productId}:${l.variantId ?? ''}`} direction="row" justifyContent="space-between" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography fontSize={13.5} noWrap>
                      {l.name}{l.variantName ? ` (${l.variantName})` : ''}
                    </Typography>
                    <Typography fontSize={12} color="text.secondary" className="mono">
                      {l.qty} × {money(l.unitPrice)} {l.unit === 'box' ? t('product.perBox') : t('product.perPiece')}
                    </Typography>
                  </Box>
                  <Typography fontSize={13.5} className="mono" fontWeight={600}>{money(l.lineTotal)}</Typography>
                </Stack>
              ))}
            </Stack>
          </OrderSummary>
        </Grid>
      </Grid>
    </Container>
  );
}
