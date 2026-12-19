'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import { useTranslations } from 'next-intl';
import VirtualStoreCard from '@/components/card/VirtualStoreCard';
import StatusChip from '@/components/common/StatusChip';
import EmptyState from '@/components/shop/EmptyState';
import { useLiveOrder } from '@/hooks/useLiveOrder';
import { useShopInfo } from '@/store/shop';
import { dateTime, money } from '@/lib/format';

function OrderView() {
  const t = useTranslations();
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const token = useSearchParams().get('t');
  const shop = useShopInfo();
  const { order, notFound, error, serverOffsetMs, reload } = useLiveOrder(decodeURIComponent(orderNumber), token, 15000);

  if (notFound) {
    return (
      <Container maxWidth="sm">
        <EmptyState icon={<SearchOffOutlined />} title={t('pay.notFoundTitle')} text={t('pay.notFoundText')}
          action={<Button component={Link} href="/products" variant="contained">{t('pay.shopAgain')}</Button>} />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => void reload()}>{t('common.retry')}</Button>}>{error}</Alert>
        )}
        <Skeleton width={260} height={48} />
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 5 }}><Skeleton variant="rounded" sx={{ borderRadius: '18px', aspectRatio: '440 / 278', height: 'auto' }} /></Grid>
          <Grid size={{ xs: 12, md: 7 }}><Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} /></Grid>
        </Grid>
      </Container>
    );
  }

  const tokenQuery = `?t=${encodeURIComponent(token ?? '')}`;
  const wholesale = order.mode === 'WHOLESALE';
  const timeline = [
    { label: t('order.created'), at: order.createdAt },
    { label: t('order.markedPaid'), at: order.paidMarkedAt },
    { label: t('order.confirmed'), at: order.confirmedAt },
    { label: t('order.completed'), at: order.completedAt },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} fontSize={{ xs: 22, md: 30 }} className="mono">
            {t('order.title', { number: order.orderNumber })}
          </Typography>
          <Typography color="text.secondary" fontSize={14}>{dateTime(order.createdAt)}</Typography>
        </Box>
        <StatusChip status={order.status} label={t(`status.${order.status}`)} size="medium" />
      </Stack>

      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 5 }}>
          <VirtualStoreCard
            shopName={order.shopName || shop.shopName}
            shopUrl={shop.siteUrl}
            customerName={order.customerName}
            orderNumber={order.orderNumber}
            itemCount={order.itemCount}
            total={order.total}
            mode={order.mode}
            date={order.createdAt}
            status={order.status}
            expiresAt={order.expiresAt}
            telegramDeepLink={order.telegramDeepLink}
            trackingUrl={order.trackingUrl}
            serverOffsetMs={serverOffsetMs}
          />
          {order.status === 'PENDING' && (
            <Button fullWidth size="large" variant="contained" startIcon={<PaymentsOutlined />} sx={{ mt: 3 }}
              component={Link} href={`/pay/${encodeURIComponent(order.orderNumber)}${tokenQuery}`}>
              {t('order.payNow')}
            </Button>
          )}

          <Card sx={{ p: 2.5, mt: 3 }}>
            <Typography fontWeight={800} sx={{ mb: 1.5 }}>{t('order.timeline')}</Typography>
            <Stack spacing={1.25}>
              {timeline.map((s) => (
                <Stack key={s.label} direction="row" spacing={1.5} alignItems="center">
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: s.at ? 'success.main' : '#e5e7eb', flexShrink: 0 }} />
                  <Typography fontSize={14} sx={{ flex: 1 }} color={s.at ? 'text.primary' : 'text.secondary'}>{s.label}</Typography>
                  <Typography fontSize={13} color="text.secondary" className="mono">{s.at ? dateTime(s.at) : '—'}</Typography>
                </Stack>
              ))}
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>{t('order.items')}</Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ pl: 0 }}>{t('common.products')}</TableCell>
                    <TableCell align="right">{t('order.qty')}</TableCell>
                    <TableCell align="right">{t('order.price')}</TableCell>
                    <TableCell align="right" sx={{ pr: 0 }}>{t('cart.total')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {order.items.map((it, i) => (
                    <TableRow key={i}>
                      <TableCell sx={{ pl: 0 }}>
                        <Typography fontSize={14} fontWeight={600}>{it.productName}</Typography>
                        {wholesale && (
                          <Typography fontSize={12} color="text.secondary">{t('product.unitsPerBox', { n: it.unitsPerBox })}</Typography>
                        )}
                      </TableCell>
                      <TableCell align="right" className="mono">
                        {it.qty} {wholesale ? t('common.box') : t('common.pcs')}
                      </TableCell>
                      <TableCell align="right" className="mono">{money(it.unitPrice)}</TableCell>
                      <TableCell align="right" className="mono" sx={{ pr: 0, fontWeight: 700 }}>{money(it.subtotal)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <Stack spacing={1} sx={{ mt: 2 }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">{t('cart.subtotal')}</Typography>
                <Typography className="mono">{money(order.subtotal)}</Typography>
              </Stack>
              {order.discount > 0 && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">{t('cart.tierDiscount')}</Typography>
                  <Typography className="mono" color="success.main">−{money(order.discount)}</Typography>
                </Stack>
              )}
              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <Typography fontWeight={800}>{t('cart.total')}</Typography>
                <Typography className="mono" fontWeight={800} fontSize={22}>{money(order.total)}</Typography>
              </Stack>
            </Stack>
          </Card>

          <Card sx={{ p: { xs: 2, md: 3 }, mt: 3 }}>
            <Typography fontWeight={800} sx={{ mb: 1 }}>{t('order.customer')}</Typography>
            <Typography>{order.customerName}</Typography>
            <Typography color="text.secondary" className="mono">{order.phone}</Typography>
            {order.note && <Typography color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>“{order.note}”</Typography>}
            <Alert severity="info" icon={false} sx={{ mt: 2, borderRadius: 3 }}>{t('footer.pickup')}</Alert>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<Container maxWidth="lg" sx={{ py: 4 }}><Skeleton variant="rounded" height={280} sx={{ borderRadius: 4 }} /></Container>}>
      <OrderView />
    </Suspense>
  );
}
