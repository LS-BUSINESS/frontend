'use client';

import { useState } from 'react';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { adminOrdersApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { money } from '@/lib/format';
import type { AdminOrderDetail, AdminOrderSummary } from '@/lib/api/types';

export type OrderAction = 'confirm' | 'reject' | 'accept' | 'complete' | 'cancel';

const COPY: Record<OrderAction, { title: string; text: (o: AdminOrderSummary) => string; label: string; danger: boolean; done: string }> = {
  confirm: {
    title: 'Confirm payment?',
    text: (o) => `Mark ${o.orderNumber} (${money(o.total)}) as paid. The customer is notified on Telegram.`,
    label: 'Confirm payment',
    danger: false,
    done: 'Payment confirmed',
  },
  reject: {
    title: 'Reject payment?',
    text: (o) => `The payment for ${o.orderNumber} was not found. The order goes back to pending with 15 more minutes and the customer is asked to check again.`,
    label: 'Reject payment',
    danger: true,
    done: 'Payment rejected',
  },
  accept: {
    title: 'Accept order?',
    text: (o) => `Notify ${o.customerName} on Telegram that ${o.orderNumber} is accepted and being prepared for delivery, and update the Telegram admin alert.`,
    label: 'Accept order',
    danger: false,
    done: 'Order accepted',
  },
  complete: {
    title: 'Mark as completed?',
    text: (o) => `${o.orderNumber} was picked up by ${o.customerName}.`,
    label: 'Complete order',
    danger: false,
    done: 'Order completed',
  },
  cancel: {
    title: 'Cancel order?',
    text: (o) => `${o.orderNumber} will be cancelled and its stock returned. This cannot be undone.`,
    label: 'Cancel order',
    danger: true,
    done: 'Order cancelled',
  },
};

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
  const { enqueueSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const copy = action ? COPY[action] : null;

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
      text={order && copy ? copy.text(order) : ''}
      confirmLabel={copy?.label}
      cancelLabel="Back"
      danger={copy?.danger}
      busy={busy}
      onConfirm={run}
      onClose={onClose}
    />
  );
}
