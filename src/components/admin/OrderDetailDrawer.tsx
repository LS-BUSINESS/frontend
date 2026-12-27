'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import TelegramIcon from '@mui/icons-material/Telegram';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import { useTranslations } from 'next-intl';
import StatusChip from '@/components/common/StatusChip';
import OrderActionDialog, { allowedActions, type OrderAction } from '@/components/admin/OrderActionDialog';
import { adminOrdersApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { dateTime, money } from '@/lib/format';
import type { AdminOrderDetail } from '@/lib/api/types';

const ACTION_BUTTON: Record<OrderAction, { color: 'success' | 'error' | 'primary' | 'inherit'; variant: 'contained' | 'outlined' }> = {
  confirm: { color: 'success', variant: 'contained' },
  reject: { color: 'error', variant: 'outlined' },
  accept: { color: 'success', variant: 'contained' },
  complete: { color: 'primary', variant: 'contained' },
  cancel: { color: 'inherit', variant: 'outlined' },
};

function Proof({ orderId }: { orderId: number }) {
  const t = useTranslations('admin');
  const [url, setUrl] = useState<string | null>(null);
  const [type, setType] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const load = async () => {
    setState('loading');
    try {
      const blob = await adminOrdersApi.proof(orderId);
      setType(blob.type);
      setUrl(URL.createObjectURL(blob));
      setState('idle');
    } catch (err) {
      setError(errorMessage(err));
      setState('error');
    }
  };

  if (url) {
    return type.startsWith('image/') ? (
      <Box component="a" href={url} target="_blank" rel="noopener" sx={{ display: 'block' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="Payment screenshot" style={{ width: '100%', borderRadius: 12, border: '1px solid #ececf0' }} />
      </Box>
    ) : (
      <Button href={url} target="_blank" startIcon={<OpenInNewOutlined />}>{t('orders.openFile')}</Button>
    );
  }
  return (
    <Stack spacing={1}>
      <Button variant="outlined" color="inherit" startIcon={state === 'loading' ? <CircularProgress size={16} /> : <ImageOutlined />}
        onClick={load} disabled={state === 'loading'} sx={{ alignSelf: 'flex-start' }}>
        {t('orders.showScreenshot')}
      </Button>
      {state === 'error' && <Alert severity="warning">{error}</Alert>}
    </Stack>
  );
}

export default function OrderDetailDrawer({ orderId, onClose, onChanged }: {
  orderId: number | null;
  onClose: () => void;
  onChanged: (o: AdminOrderDetail) => void;
}) {
  const t = useTranslations('admin');
  const tStatus = useTranslations('status');
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<OrderAction | null>(null);

  useEffect(() => {
    setOrder(null);
    setError(null);
    if (orderId == null) return;
    let alive = true;
    adminOrdersApi.detail(orderId)
      .then((o) => alive && setOrder(o))
      .catch((err) => alive && setError(errorMessage(err)));
    return () => {
      alive = false;
    };
  }, [orderId]);

  const wholesale = order?.mode === 'WHOLESALE';
  const row = (label: ReactNode, value: ReactNode) => (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.5 }}>
      <Typography fontSize={13.5} color="text.secondary" component="div">{label}</Typography>
      <Typography fontSize={13.5} component="div" textAlign="right">{value}</Typography>
    </Stack>
  );

  return (
    <Drawer anchor="right" open={orderId != null} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 520 } } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 2, borderBottom: '1px solid #ececf0' }}>
        <Box>
          <Typography fontWeight={800} fontSize={18} className="mono">{order?.orderNumber ?? '…'}</Typography>
          {order && <Typography fontSize={12.5} color="text.secondary">{wholesale ? t('common.wholesale') : t('common.retail')} · {t('orders.created')} {dateTime(order.createdAt)}</Typography>}
        </Box>
        <IconButton onClick={onClose} aria-label="Close"><CloseOutlined /></IconButton>
      </Stack>

      <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
        {error && <Alert severity="error">{error}</Alert>}
        {!order && !error && (
          <Stack spacing={1.5}><Skeleton height={40} /><Skeleton variant="rounded" height={140} /><Skeleton variant="rounded" height={200} /></Stack>
        )}
        {order && (
          <Stack spacing={3}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <StatusChip status={order.status} label={tStatus(order.status)} size="medium" />
              <Typography className="mono" fontWeight={800} fontSize={24}>{money(order.total)}</Typography>
            </Stack>

            {allowedActions(order.status).length > 0 && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {allowedActions(order.status).map((a) => {
                  const acceptedDone = a === 'accept' && Boolean(order.acceptedAt);
                  return (
                    <Button
                      key={a}
                      size="small"
                      color={ACTION_BUTTON[a].color}
                      variant={ACTION_BUTTON[a].variant}
                      disabled={acceptedDone}
                      onClick={() => setAction(a)}
                    >
                      {acceptedDone ? t('orders.actions.accepted') : t(`orders.actions.${a}`)}
                    </Button>
                  );
                })}
              </Stack>
            )}
            {order.rejectCount > 0 && (
              <Alert severity="warning">{t('orders.rejectedBanner', { count: order.rejectCount })}</Alert>
            )}

            <Box>
              <Typography fontWeight={800} sx={{ mb: 1 }}>{t('orders.customer')}</Typography>
              {row(t('orders.name'), order.customerName)}
              {row(t('orders.phone'), (
                <Stack direction="row" spacing={0.5} alignItems="center" component="a" href={`tel:${order.phone}`}>
                  <PhoneOutlined sx={{ fontSize: 16 }} /><span className="mono">{order.phone}</span>
                </Stack>
              ))}
              {row(t('orders.telegram'), order.telegramUsername ? (
                <Stack direction="row" spacing={0.5} alignItems="center" component="a" href={`https://t.me/${order.telegramUsername}`} target="_blank" rel="noopener" sx={{ color: '#229ED9' }}>
                  <TelegramIcon sx={{ fontSize: 16 }} /><span>@{order.telegramUsername}</span>
                </Stack>
              ) : order.telegramChatId ? t('orders.linkedNoUsername') : t('orders.notLinked'))}
              {order.note && row(t('orders.note'), <span style={{ whiteSpace: 'pre-line' }}>{order.note}</span>)}
            </Box>

            <Box>
              <Typography fontWeight={800} sx={{ mb: 1 }}>{t('orders.itemsCount', { count: order.itemCount })}</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ pl: 0 }}>{t('orders.colProduct')}</TableCell>
                    <TableCell align="right">{t('orders.colQty')}</TableCell>
                    <TableCell align="right">{t('orders.colPrice')}</TableCell>
                    <TableCell align="right" sx={{ pr: 0 }}>{t('orders.colSubtotal')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {order.items.map((it, i) => (
                    <TableRow key={i}>
                      <TableCell sx={{ pl: 0 }}>
                        <Typography fontSize={13.5} fontWeight={600}>{it.productName}</Typography>
                        {wholesale && <Typography fontSize={12} color="text.secondary">{it.unitsPerBox} pcs / box · {it.qty * it.unitsPerBox} pcs</Typography>}
                      </TableCell>
                      <TableCell align="right" className="mono">{it.qty}{wholesale ? ' box' : ''}</TableCell>
                      <TableCell align="right" className="mono">{money(it.unitPrice)}</TableCell>
                      <TableCell align="right" className="mono" sx={{ pr: 0 }}>{money(it.subtotal)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Box sx={{ mt: 1.5 }}>
                {row(t('orders.subtotal'), <span className="mono">{money(order.subtotal)}</span>)}
                {order.discount > 0 && row(t('orders.tierDiscount'), <span className="mono">−{money(order.discount)}</span>)}
                {row(<b>{t('orders.total')}</b>, <b className="mono">{money(order.total)}</b>)}
              </Box>
            </Box>

            {order.hasProof && (
              <Box>
                <Typography fontWeight={800} sx={{ mb: 1 }}>{t('orders.paymentScreenshot')}</Typography>
                <Proof orderId={order.id} />
              </Box>
            )}

            <Box>
              <Typography fontWeight={800} sx={{ mb: 1 }}>{t('orders.timeline')}</Typography>
              {row(t('orders.created'), dateTime(order.createdAt))}
              {row(t('orders.expires'), dateTime(order.expiresAt))}
              {row(t('orders.markedPaid'), dateTime(order.paidMarkedAt))}
              {row(t('orders.confirmed'), order.confirmedAt ? `${dateTime(order.confirmedAt)}${order.confirmedBy ? ` · ${order.confirmedBy}` : ''}` : '—')}
              {row(t('orders.accepted'), order.acceptedAt ? `${dateTime(order.acceptedAt)}${order.acceptedBy ? ` · ${order.acceptedBy}` : ''}` : '—')}
              {row(t('orders.completed'), dateTime(order.completedAt))}
              {row(t('orders.cancelled'), dateTime(order.cancelledAt))}
            </Box>

            <Divider />
            <Button href={order.trackingUrl} target="_blank" rel="noopener" startIcon={<OpenInNewOutlined />} color="inherit" sx={{ alignSelf: 'flex-start' }}>
              {t('orders.openCustomerPage')}
            </Button>
          </Stack>
        )}
      </Box>

      <OrderActionDialog
        order={order}
        action={action}
        onClose={() => setAction(null)}
        onDone={(updated) => {
          setOrder(updated);
          onChanged(updated);
        }}
      />
    </Drawer>
  );
}
