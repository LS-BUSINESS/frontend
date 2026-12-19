'use client';

import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import ReplayOutlined from '@mui/icons-material/ReplayOutlined';
import type { OrderAction } from '@/components/admin/OrderActionDialog';
import { dateTime, money } from '@/lib/format';
import type { AdminOrderSummary } from '@/lib/api/types';
import SectionCard, { EmptyNote } from '@/components/admin/SectionCard';
import { orderHref, ordersByStatusHref } from './orderLinks';

dayjs.extend(relativeTime);

/** Waiting longer than this is flagged so the oldest payments get attention first. */
const LATE_AFTER_MIN = 15;

function QueueRow({ order, onAction }: { order: AdminOrderSummary; onAction: (o: AdminOrderSummary, a: OrderAction) => void }) {
  const since = order.paidMarkedAt ?? order.createdAt;
  const late = dayjs().diff(since, 'minute') >= LATE_AFTER_MIN;

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        py: 1.25, px: 1.25, mx: -1.25, borderRadius: 2.5,
        '&:hover': { bgcolor: '#fafafb' },
        '& + &': { borderTop: '1px solid', borderColor: 'divider', borderRadius: 0 },
      }}
    >
      <Box sx={{ width: 4, alignSelf: 'stretch', borderRadius: 2, bgcolor: late ? 'warning.main' : '#e5e7eb', flexShrink: 0 }} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Link href={orderHref(order.orderNumber)} className="mono" style={{ fontWeight: 700, fontSize: 13.5 }}>{order.orderNumber}</Link>
          {order.hasProof && (
            <Tooltip title="Payment proof uploaded"><ImageOutlined sx={{ fontSize: 15, color: 'text.secondary' }} /></Tooltip>
          )}
          {order.rejectCount > 0 && (
            <Tooltip title={`Rejected ${order.rejectCount}× before`}>
              <Chip size="small" icon={<ReplayOutlined />} label={order.rejectCount}
                sx={{ height: 18, fontSize: 11, bgcolor: '#fef2f2', color: '#b91c1c', '& .MuiChip-icon': { fontSize: 12, color: 'inherit', ml: 0.5 }, '& .MuiChip-label': { px: 0.5 } }} />
            </Tooltip>
          )}
        </Stack>
        <Typography fontSize={12.5} color="text.secondary" noWrap>
          {order.customerName}{order.telegramUsername ? ` · @${order.telegramUsername}` : ''}
        </Typography>
        <Tooltip title={`Marked paid ${dateTime(since)}`}>
          <Typography fontSize={11.5} fontWeight={600} color={late ? 'warning.dark' : 'text.secondary'} sx={{ width: 'fit-content' }}>
            {dayjs(since).fromNow()}
          </Typography>
        </Tooltip>
      </Box>
      <Stack alignItems="flex-end" spacing={0.75} sx={{ flexShrink: 0 }}>
        <Typography className="mono" fontWeight={700} fontSize={14}>{money(order.total)}</Typography>
        <Stack direction="row" spacing={0.75}>
          <Tooltip title="Reject payment">
            <Button size="small" variant="outlined" color="error" aria-label={`Reject ${order.orderNumber}`}
              onClick={() => onAction(order, 'reject')} sx={{ minWidth: 0, px: 0.75, height: 30 }}>
              <CloseRounded fontSize="small" />
            </Button>
          </Tooltip>
          <Button size="small" variant="contained" color="success" startIcon={<CheckRounded />}
            onClick={() => onAction(order, 'confirm')} sx={{ height: 30, px: 1.5 }}>
            Confirm
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}

/** The actionable list: payments customers marked as sent, oldest first. */
export default function PaymentQueue({ orders, onAction }: {
  orders: AdminOrderSummary[] | null;
  onAction: (o: AdminOrderSummary, a: OrderAction) => void;
}) {
  const count = orders?.length ?? 0;

  return (
    <SectionCard
      title={(
        <Stack direction="row" spacing={1} alignItems="center" component="span">
          <span>Payments to confirm</span>
          {count > 0 && <Chip size="small" label={count} color="primary" sx={{ height: 20, fontSize: 11.5 }} />}
        </Stack>
      )}
      subtitle="Oldest first · refreshes every 20s"
      action={count > 0 && (
        <Button component={Link} href={ordersByStatusHref('PAYMENT_SUBMITTED')} size="small" color="inherit" sx={{ px: 1 }}>View all</Button>
      )}
    >
      {orders === null ? (
        <Stack spacing={1.5}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={64} />)}</Stack>
      ) : count === 0 ? (
        <EmptyNote icon={<TaskAltOutlined />}>No payments waiting — all caught up.</EmptyNote>
      ) : (
        <Box sx={{ maxHeight: 340, overflowY: 'auto', mx: -1, px: 1 }}>
          {orders.map((o) => <QueueRow key={o.id} order={o} onAction={onAction} />)}
        </Box>
      )}
    </SectionCard>
  );
}
