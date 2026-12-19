'use client';

import Link from 'next/link';
import Button from '@mui/material/Button';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import { useTranslations } from 'next-intl';
import StatusNotice from '@/components/shop/ui/StatusNotice';
import type { OrderStatus } from '@/lib/api/types';

export type PayPhase = 'pending' | 'checking' | 'paid' | 'expired' | 'cancelled';

/** Collapse the order status (and the local countdown) into what the pay page should show. */
export function payPhase(status: OrderStatus, expired: boolean): PayPhase {
  if (status === 'SUCCESS' || status === 'COMPLETED') return 'paid';
  if (status === 'PAYMENT_SUBMITTED') return 'checking';
  if (status === 'CANCELLED') return 'cancelled';
  if (status === 'ABANDONED' || expired) return 'expired';
  return 'pending';
}

const actionSx = { borderRadius: '999px', whiteSpace: 'nowrap', bgcolor: '#fff' } as const;

/** Paid / checking / expired / cancelled message; nothing while the order is still waiting for payment. */
export default function OrderStateNotice({ phase, orderHref }: { phase: PayPhase; orderHref: string }) {
  const t = useTranslations('pay');
  const shopAgain = (
    <Button variant="outlined" color="inherit" component={Link} href="/products" sx={actionSx}>{t('shopAgain')}</Button>
  );

  switch (phase) {
    case 'paid':
      return (
        <StatusNotice tone="success" title={t('paidTitle')} text={t('paidText')}
          action={<Button variant="outlined" color="inherit" component={Link} href={orderHref} startIcon={<ReceiptLongOutlined />} sx={actionSx}>{t('viewOrder')}</Button>} />
      );
    case 'checking':
      return <StatusNotice tone="info" title={t('checkingTitle')} text={t('checkingText')} />;
    case 'expired':
      return <StatusNotice tone="warning" title={t('expiredTitle')} text={t('expiredText')} action={shopAgain} />;
    case 'cancelled':
      return <StatusNotice tone="error" title={t('cancelledTitle')} action={shopAgain} />;
    default:
      return null;
  }
}
