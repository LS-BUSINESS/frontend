'use client';

import { useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import StatusChip from '@/components/common/StatusChip';
import { dateTime, money } from '@/lib/format';
import type { AdminOrderSummary, OrderStatus } from '@/lib/api/types';
import SectionCard, { EmptyNote } from '@/components/admin/SectionCard';
import { orderHref, ordersByStatusHref } from './orderLinks';
import type { OrderLists } from './useDashboardData';

type TabKey = 'paid' | 'abandoned';

const TABS: Record<TabKey, { label: string; empty: string; status: OrderStatus[]; timeLabel: string; time: (o: AdminOrderSummary) => string | null }> = {
  paid: { label: 'Paid', empty: 'No paid orders yet.', status: ['SUCCESS', 'COMPLETED'], timeLabel: 'Confirmed', time: (o) => o.confirmedAt },
  abandoned: { label: 'Abandoned', empty: 'No abandoned orders.', status: ['ABANDONED'], timeLabel: 'Expired', time: (o) => o.expiresAt },
};

function OrdersTable({ rows, tab }: { rows: AdminOrderSummary[]; tab: TabKey }) {
  const cfg = TABS[tab];
  return (
    <Box sx={{ overflowX: 'auto', mx: { xs: -2, md: -2.5 } }}>
      <Table size="small" sx={{ '& td, & th': { borderColor: '#f1f1f4' }, '& tr > :first-of-type': { pl: { xs: 2, md: 2.5 } }, '& tr > :last-child': { pr: { xs: 2, md: 2.5 } } }}>
        <TableHead>
          <TableRow>
            <TableCell>Order</TableCell>
            <TableCell>Customer</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>{cfg.timeLabel}</TableCell>
            <TableCell align="right">Total</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((o) => (
            <TableRow key={o.id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Link href={orderHref(o.orderNumber)} className="mono" style={{ fontWeight: 700 }}>{o.orderNumber}</Link>
                <Typography fontSize={11.5} color="text.secondary">{o.mode === 'WHOLESALE' ? 'Wholesale' : 'Retail'} · {o.itemCount} items</Typography>
              </TableCell>
              <TableCell sx={{ maxWidth: 200 }}>
                <Typography fontSize={13.5} fontWeight={600} noWrap>{o.customerName}</Typography>
                {o.telegramUsername && <Typography fontSize={12} color="text.secondary" noWrap>@{o.telegramUsername}</Typography>}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}><a href={`tel:${o.phone}`} className="mono">{o.phone}</a></TableCell>
              <TableCell><StatusChip status={o.status} /></TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{dateTime(cfg.time(o))}</TableCell>
              <TableCell align="right" className="mono" sx={{ whiteSpace: 'nowrap', fontWeight: 700 }}>{money(o.total)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

/** Latest paid and abandoned orders, one tab each. */
export default function RecentOrdersCard({ orders }: { orders: Pick<OrderLists, 'paid' | 'abandoned'> }) {
  const [tab, setTab] = useState<TabKey>('paid');
  const rows = orders[tab];

  return (
    <SectionCard
      title="Recent orders"
      action={<Button component={Link} href={ordersByStatusHref(...TABS[tab].status)} size="small" color="inherit" sx={{ px: 1 }}>View all</Button>}
    >
      <Tabs
        value={tab}
        onChange={(_, v: TabKey) => setTab(v)}
        sx={{ minHeight: 36, mt: -1, mb: 1, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTab-root': { minHeight: 36, px: 0, mr: 3, minWidth: 0, fontSize: 13.5 } }}
      >
        {(Object.keys(TABS) as TabKey[]).map((k) => (
          <Tab key={k} value={k} label={`${TABS[k].label}${orders[k]?.length ? ` · ${orders[k]!.length}` : ''}`} />
        ))}
      </Tabs>
      {rows === null ? (
        <Stack spacing={1}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={40} />)}</Stack>
      ) : rows.length === 0 ? (
        <EmptyNote icon={<ReceiptLongOutlined />}>{TABS[tab].empty}</EmptyNote>
      ) : (
        <OrdersTable rows={rows} tab={tab} />
      )}
    </SectionCard>
  );
}
