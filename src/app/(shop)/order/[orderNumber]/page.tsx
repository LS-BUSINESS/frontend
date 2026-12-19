'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import { useTranslations } from 'next-intl';
import VirtualStoreCard from '@/components/card/VirtualStoreCard';
import StatusChip from '@/components/common/StatusChip';
import OrderItems from '@/components/order/OrderItems';
import OrderTimeline from '@/components/order/OrderTimeline';
import EmptyState from '@/components/shop/EmptyState';
import CardStage from '@/components/shop/ui/CardStage';
import PageTitle from '@/components/shop/ui/PageTitle';
import Panel from '@/components/shop/ui/Panel';
import { useLiveOrder } from '@/hooks/useLiveOrder';
import type { PublicOrder } from '@/lib/api/types';
import { useShopInfo } from '@/store/shop';
import { dateTime } from '@/lib/format';
import { SHOP } from '@/theme/shop';

const POLL_MS = 15_000;

function OrderSkeleton({ error, onRetry }: { error?: string | null; onRetry: () => void }) {
  const t = useTranslations('common');
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: SHOP.radius.md }} action={<Button color="inherit" onClick={onRetry}>{t('retry')}</Button>}>{error}</Alert>
      )}
      <Skeleton width={280} height={52} sx={{ mb: 3 }} />
      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 5 }}><Skeleton variant="rounded" height={340} sx={{ borderRadius: SHOP.radius.lg }} /></Grid>
        <Grid size={{ xs: 12, md: 7 }}><Skeleton variant="rounded" height={340} sx={{ borderRadius: SHOP.radius.lg }} /></Grid>
      </Grid>
    </Container>
  );
}

function CustomerPanel({ order }: { order: PublicOrder }) {
  const t = useTranslations();
  return (
    <Panel title={t('order.customer')}>
      <Typography fontWeight={650}>{order.customerName}</Typography>
      <Typography color={SHOP.muted} className="mono" fontSize={14}>{order.phone}</Typography>
      {order.note && <Typography color={SHOP.muted} fontSize={14} sx={{ mt: 1, whiteSpace: 'pre-line' }}>“{order.note}”</Typography>}
      <Stack direction="row" spacing={1.25} alignItems="flex-start"
        sx={{ mt: 2, p: 1.75, borderRadius: SHOP.radius.md, bgcolor: SHOP.tint, border: `1px solid ${SHOP.tintStrong}` }}>
        <LocalShippingOutlined sx={{ color: 'primary.main', fontSize: 20, mt: '1px' }} />
        <Typography fontSize={13.5}>{t('footer.pickup')}</Typography>
      </Stack>
    </Panel>
  );
}

function OrderView() {
  const t = useTranslations();
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const token = useSearchParams().get('t');
  const shop = useShopInfo();
  const { order, notFound, error, serverOffsetMs, reload } = useLiveOrder(decodeURIComponent(orderNumber), token, POLL_MS);

  if (notFound) {
    return (
      <Container maxWidth="sm">
        <EmptyState icon={<SearchOffOutlined />} title={t('pay.notFoundTitle')} text={t('pay.notFoundText')}
          action={<Button component={Link} href="/products" variant="contained">{t('pay.shopAgain')}</Button>} />
      </Container>
    );
  }

  if (!order) return <OrderSkeleton error={error} onRetry={() => void reload()} />;

  const payHref = `/pay/${encodeURIComponent(order.orderNumber)}?t=${encodeURIComponent(token ?? '')}`;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle
        title={<Box component="span" className="mono">{t('order.title', { number: order.orderNumber })}</Box>}
        subtitle={dateTime(order.createdAt)}
        actions={<StatusChip status={order.status} label={t(`status.${order.status}`)} size="medium" />}
      />

      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <CardStage>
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
            </CardStage>
            {order.status === 'PENDING' && (
              <Button fullWidth size="large" variant="contained" startIcon={<PaymentsOutlined />} component={Link} href={payHref}
                sx={{ borderRadius: SHOP.radius.pill }}>
                {t('order.payNow')}
              </Button>
            )}
            <OrderTimeline order={order} />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2.5}>
            <OrderItems order={order} />
            <CustomerPanel order={order} />
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<OrderSkeleton onRetry={() => undefined} />}>
      <OrderView />
    </Suspense>
  );
}
