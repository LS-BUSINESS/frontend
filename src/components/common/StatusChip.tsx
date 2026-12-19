'use client';

import Chip, { type ChipProps } from '@mui/material/Chip';
import type { OrderStatus } from '@/lib/api/types';

export const STATUS_COLORS: Record<OrderStatus, { bg: string; fg: string; border: string }> = {
  PENDING: { bg: '#fff7ed', fg: '#c2410c', border: 'rgba(234, 88, 12, 0.35)' },
  PAYMENT_SUBMITTED: { bg: '#fffbeb', fg: '#b45309', border: 'rgba(217, 119, 6, 0.35)' },
  SUCCESS: { bg: '#f0fdf4', fg: '#15803d', border: 'rgba(22, 163, 74, 0.35)' },
  COMPLETED: { bg: '#eff6ff', fg: '#1d4ed8', border: 'rgba(37, 99, 235, 0.35)' },
  ABANDONED: { bg: '#f9fafb', fg: '#4b5563', border: 'rgba(107, 114, 128, 0.30)' },
  CANCELLED: { bg: '#fef2f2', fg: '#b91c1c', border: 'rgba(220, 38, 38, 0.35)' },
};

export const STATUS_LABELS_EN: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  PAYMENT_SUBMITTED: 'Awaiting confirmation',
  SUCCESS: 'Paid',
  COMPLETED: 'Completed',
  ABANDONED: 'Abandoned',
  CANCELLED: 'Cancelled',
};

function StatusIcon({ status }: { status: OrderStatus }) {
  const common = {
    width: 13,
    height: 13,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: { marginLeft: 8, flexShrink: 0 },
    'aria-hidden': true,
  };
  switch (status) {
    case 'SUCCESS':
    case 'COMPLETED':
      return <svg {...common}><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
    case 'PENDING':
    case 'PAYMENT_SUBMITTED':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v4.8l3 1.8" /></svg>;
    case 'CANCELLED':
      return <svg {...common}><path d="M18 6L6 18M6 6l12 12" /></svg>;
    case 'ABANDONED':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>;
  }
}

/** Colored order status chip; the label is passed in so the shop (translated) and admin (English) can share it. */
export default function StatusChip({ status, label, size = 'small', sx }: {
  status: OrderStatus;
  label?: string;
  size?: ChipProps['size'];
  sx?: ChipProps['sx'];
}) {
  const c = STATUS_COLORS[status];
  return (
    <Chip
      size={size}
      label={label ?? STATUS_LABELS_EN[status]}
      icon={<StatusIcon status={status} />}
      sx={{
        bgcolor: c.bg,
        color: c.fg,
        border: `1px solid ${c.border}`,
        borderRadius: '8px',
        fontWeight: 700,
        letterSpacing: '0.02em',
        '& .MuiChip-icon': { color: 'inherit' },
        ...sx,
      }}
    />
  );
}
