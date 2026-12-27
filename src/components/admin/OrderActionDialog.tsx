'use client';

import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminOrdersApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { money } from '@/lib/format';
import type { AdminOrderDetail, AdminOrderSummary } from '@/lib/api/types';

export type OrderAction = 'confirm' | 'reject' | 'accept' | 'complete' | 'cancel';

/** Which actions the backend allows for a status (mirrors OrderStatus.canTransitionTo). */
export function allowedActions(status: AdminOrderSummary['status']): OrderAction[] {
  switch (status) {
    case 'PAYMENT_SUBMITTED':
      return ['confirm', 'reject', 'cancel'];
    case 'PENDING':
      return ['cancel'];
    case 'SUCCESS':
      return ['accept', 'complete'];
    default:
      return [];
  }
}

export default function OrderActionDialog({ order, action, onClose, onDone }: {
  order: AdminOrderSummary | null;
  action: OrderAction | null;
  onClose: () => void;
  onDone: (updated: AdminOrderDetail) => void;
}) {
  const t = useTranslations('admin');
  const { enqueueSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);

  const copy = action && order ? {
    title: t(`orders.dialogs.${action}Title`),
    text: t(`orders.dialogs.${action}Text`, {
      orderNumber: order.orderNumber,
      total: money(order.total),
      customer: order.customerName,
    }),
    label: t(`orders.dialogs.${action}Btn`),
    danger: action === 'reject' || action === 'cancel',
    done: t(`orders.dialogs.${action}Done`),
  } : null;

  const run = async () => {
    if (!order || !action || !copy) return;
    setBusy(true);
    try {
      const updated = await adminOrdersApi.action(order.id, action);
      enqueueSnackbar(`${copy.done} · ${order.orderNumber}`, { variant: 'success' });
      onDone(updated);
      onClose();
    } catch (err) {
      enqueueSnackbar(errorMessage(err), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmDialog
      open={!!order && !!copy}
      title={copy?.title ?? ''}
      text={copy?.text ?? ''}
      confirmLabel={copy?.label}
      cancelLabel={t('common.back')}
      danger={copy?.danger}
      busy={busy}
      onConfirm={run}
      onClose={onClose}
    />
  );
}
