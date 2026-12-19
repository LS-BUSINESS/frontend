'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import VirtualStoreCard, { type VirtualStoreCardHandle } from '@/components/card/VirtualStoreCard';
import CardActions from '@/components/pay/CardActions';
import OrderStateNotice, { payPhase } from '@/components/pay/OrderStateNotice';
import PaymentSteps from '@/components/pay/PaymentSteps';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/shop/EmptyState';
import CardStage from '@/components/shop/ui/CardStage';
import PageTitle from '@/components/shop/ui/PageTitle';
import { useLiveOrder } from '@/hooks/useLiveOrder';
import { useCountdown } from '@/hooks/useCountdown';
import { shopApi } from '@/lib/api/public';
import { errorMessage } from '@/lib/api/client';
import { useShopInfo } from '@/store/shop';
import { siteOrigin } from '@/lib/config';
import { SHOP } from '@/theme/shop';

const withToken = (path: string, token: string | null) => `${path}?t=${encodeURIComponent(token ?? '')}`;

function PaySkeleton({ error, onRetry }: { error?: string | null; onRetry: () => void }) {
  const t = useTranslations('common');
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: SHOP.radius.md }} action={<Button color="inherit" onClick={onRetry}>{t('retry')}</Button>}>
          {error}
        </Alert>
      )}
      <Skeleton width={220} height={52} sx={{ mb: 3 }} />
      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" height={360} sx={{ borderRadius: SHOP.radius.lg }} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" height={320} sx={{ borderRadius: SHOP.radius.lg }} /></Grid>
      </Grid>
    </Container>
  );
}

function PayView() {
  const t = useTranslations();
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const token = useSearchParams().get('t');
  const shop = useShopInfo();
  const { enqueueSnackbar } = useSnackbar();
  const { order, notFound, error, serverOffsetMs, reload, refreshStatus, applyStatus } = useLiveOrder(decodeURIComponent(orderNumber), token);
  const cardRef = useRef<VirtualStoreCardHandle>(null);
  const [flipped, setFlipped] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const countdown = useCountdown(order?.expiresAt, serverOffsetMs, order?.status === 'PENDING');
  // when the timer runs out, ask the server (the scheduler marks it ABANDONED)
  useEffect(() => {
    if (order?.status === 'PENDING' && countdown.expired) {
      const id = setTimeout(() => void refreshStatus(), 1500);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [countdown.expired, order?.status, refreshStatus]);

  if (notFound) {
    return (
      <Container maxWidth="sm">
        <EmptyState icon={<SearchOffOutlined />} title={t('pay.notFoundTitle')} text={t('pay.notFoundText')}
          action={<Button component={Link} href="/products" variant="contained">{t('pay.shopAgain')}</Button>} />
      </Container>
    );
  }

  if (!order) return <PaySkeleton error={error} onRetry={() => void reload()} />;

  const phase = payPhase(order.status, countdown.expired);
  const pending = phase === 'pending';
  const live = pending || phase === 'checking';
  const trackingUrl = order.trackingUrl || `${siteOrigin()}${withToken(`/order/${encodeURIComponent(order.orderNumber)}`, token)}`;

  const download = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const url = await cardRef.current.toPng();
      const a = document.createElement('a');
      a.href = url;
      a.download = `${order.orderNumber}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      enqueueSnackbar(t('pay.downloadFailed'), { variant: 'error' });
    } finally {
      setDownloading(false);
    }
  };

  const cancel = async () => {
    if (!token) return;
    setCancelling(true);
    try {
      applyStatus(await shopApi.cancelOrder(order.orderNumber, token));
      enqueueSnackbar(t('pay.cancelled'), { variant: 'info' });
      setConfirmCancel(false);
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
      void refreshStatus();
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle title={t('pay.title')} subtitle={t('pay.subtitle')} />

      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2.5}>
            <CardStage>
              <VirtualStoreCard
                ref={cardRef}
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
                trackingUrl={trackingUrl}
                serverOffsetMs={serverOffsetMs}
                flipped={flipped}
                onFlippedChange={setFlipped}
              />
            </CardStage>
            <CardActions
              pending={pending}
              live={live}
              telegramDeepLink={order.telegramDeepLink}
              telegramLinked={order.telegramLinked}
              downloading={downloading}
              onFlip={() => setFlipped((f) => !f)}
              onDownload={() => void download()}
            />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2.5}>
            <OrderStateNotice phase={phase} orderHref={withToken(`/order/${encodeURIComponent(order.orderNumber)}`, token)} />
            {(live || phase === 'paid') && <PaymentSteps status={order.status} linked={order.telegramLinked} />}
            {pending && (
              <Button color="error" startIcon={<CancelOutlined />} onClick={() => setConfirmCancel(true)} sx={{ alignSelf: 'flex-start', borderRadius: SHOP.radius.pill }}>
                {t('pay.cancelOrder')}
              </Button>
            )}
          </Stack>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmCancel}
        title={t('pay.cancelConfirmTitle')}
        text={t('pay.cancelConfirmText', { number: order.orderNumber })}
        confirmLabel={t('pay.cancelOrder')}
        cancelLabel={t('common.back')}
        danger
        busy={cancelling}
        onConfirm={cancel}
        onClose={() => setConfirmCancel(false)}
      />
    </Container>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<PaySkeleton onRetry={() => undefined} />}>
      <PayView />
    </Suspense>
  );
}
