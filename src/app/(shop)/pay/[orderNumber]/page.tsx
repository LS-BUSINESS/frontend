'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid2';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TelegramIcon from '@mui/icons-material/Telegram';
import FlipOutlined from '@mui/icons-material/FlipOutlined';
import SyncOutlined from '@mui/icons-material/SyncOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import VirtualStoreCard, { type VirtualStoreCardHandle } from '@/components/card/VirtualStoreCard';
import PaymentSteps from '@/components/pay/PaymentSteps';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/shop/EmptyState';
import { useLiveOrder } from '@/hooks/useLiveOrder';
import { useCountdown } from '@/hooks/useCountdown';
import { shopApi } from '@/lib/api/public';
import { errorMessage } from '@/lib/api/client';
import { useShopInfo } from '@/store/shop';
import { siteOrigin } from '@/lib/config';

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

  if (!order) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => void reload()}>{t('common.retry')}</Button>}>
            {error}
          </Alert>
        )}
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" sx={{ borderRadius: '18px', aspectRatio: '440 / 278', height: 'auto' }} /></Grid>
          <Grid size={{ xs: 12, md: 6 }}><Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} /></Grid>
        </Grid>
      </Container>
    );
  }

  const trackingUrl = order.trackingUrl || `${siteOrigin()}/order/${encodeURIComponent(order.orderNumber)}?t=${encodeURIComponent(token ?? '')}`;
  const pending = order.status === 'PENDING' && !countdown.expired;
  const checking = order.status === 'PAYMENT_SUBMITTED';
  const paid = order.status === 'SUCCESS' || order.status === 'COMPLETED';
  const closed = order.status === 'ABANDONED' || order.status === 'CANCELLED' || (order.status === 'PENDING' && countdown.expired);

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
      const s = await shopApi.cancelOrder(order.orderNumber, token);
      applyStatus(s);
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
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: { xs: 2, md: 3 } }} spacing={1}>
        <Box>
          <Typography variant="h4" fontWeight={800} fontSize={{ xs: 24, md: 32 }}>{t('pay.title')}</Typography>
          <Typography color="text.secondary" fontSize={14}>{t('pay.subtitle')}</Typography>
        </Box>
        {(pending || checking) && (
          <Chip
            size="small"
            variant="outlined"
            icon={<SyncOutlined sx={{ fontSize: 15 }} />}
            label={t('pay.live')}
            sx={{
              borderRadius: 2,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              color: 'text.secondary',
              fontWeight: 600,
              px: 0.5,
            }}
          />
        )}
      </Stack>

      <Grid container spacing={{ xs: 3, md: 5 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ py: { xs: 1, md: 2 } }}>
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
          </Box>

          <Stack spacing={1.25} sx={{ mt: 3, maxWidth: 440, mx: 'auto' }}>
            {pending && (
              order.telegramDeepLink ? (
                <>
                  <Button size="large" variant="contained" startIcon={<TelegramIcon />} href={order.telegramDeepLink}
                    target="_blank" rel="noopener noreferrer" sx={{ bgcolor: '#229ED9', '&:hover': { bgcolor: '#1c8bc0' } }}>
                    {t('pay.payTelegram')}
                  </Button>
                  <Typography fontSize={12.5} color="text.secondary" textAlign="center">{t('pay.payTelegramHint')}</Typography>
                </>
              ) : (
                <Alert severity="warning" sx={{ borderRadius: 3 }}>{t('pay.noBot')}</Alert>
              )
            )}
            {pending && shop.paymentLink && (
              <Button size="large" variant="outlined" color="primary" startIcon={<LinkOutlined />}
                href={shop.paymentLink} target="_blank" rel="noopener noreferrer">
                Pay via Bank Link
              </Button>
            )}
            <Stack direction="row" spacing={1.25}>
              <Button fullWidth variant="outlined" color="inherit" startIcon={<FlipOutlined />} onClick={() => setFlipped((f) => !f)}>
                {t('pay.flip')}
              </Button>
              <Button fullWidth variant="outlined" color="inherit" startIcon={<FileDownloadOutlined />} onClick={download} disabled={downloading}>
                {t('pay.download')}
              </Button>
            </Stack>
            {order.telegramLinked && (pending || checking) && (
              <Stack direction="row" spacing={0.75} justifyContent="center" alignItems="center" sx={{ color: '#229ED9' }}>
                <LinkOutlined sx={{ fontSize: 18 }} />
                <Typography fontSize={13} fontWeight={600}>{t('pay.linked')}</Typography>
              </Stack>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2.5}>
            {paid && (
              <Alert
                severity="success"
                sx={{ borderRadius: '14px', alignItems: 'center' }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    variant="outlined"
                    component={Link}
                    href={`/order/${encodeURIComponent(order.orderNumber)}?t=${encodeURIComponent(token ?? '')}`}
                    startIcon={<ReceiptLongOutlined />}
                    sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                  >
                    {t('pay.viewOrder')}
                  </Button>
                }
              >
                <AlertTitle sx={{ fontWeight: 800 }}>{t('pay.paidTitle')}</AlertTitle>
                {t('pay.paidText')}
              </Alert>
            )}
            {checking && (
              <Alert severity="info" sx={{ borderRadius: '14px' }}>
                <AlertTitle sx={{ fontWeight: 800 }}>{t('pay.checkingTitle')}</AlertTitle>
                {t('pay.checkingText')}
              </Alert>
            )}
            {closed && (
              <Alert
                severity={order.status === 'CANCELLED' ? 'error' : 'warning'}
                sx={{ borderRadius: '14px', alignItems: 'center' }}
                action={
                  <Button color="inherit" size="small" variant="outlined" component={Link} href="/products" sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {t('pay.shopAgain')}
                  </Button>
                }
              >
                <AlertTitle sx={{ fontWeight: 800 }}>
                  {order.status === 'CANCELLED' ? t('pay.cancelledTitle') : t('pay.expiredTitle')}
                </AlertTitle>
                {order.status !== 'CANCELLED' && t('pay.expiredText')}
              </Alert>
            )}

            {(pending || checking || paid) && <PaymentSteps status={order.status} linked={order.telegramLinked} />}

            {pending && (
              <Button color="error" startIcon={<CancelOutlined />} onClick={() => setConfirmCancel(true)} sx={{ alignSelf: 'flex-start' }}>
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
    <Suspense fallback={<Container maxWidth="lg" sx={{ py: 4 }}><Skeleton variant="rounded" height={280} sx={{ borderRadius: 4 }} /></Container>}>
      <PayView />
    </Suspense>
  );
}
