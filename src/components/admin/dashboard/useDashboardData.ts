'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminOrdersApi, adminStatsApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import type { AdminOrderSummary, Stats } from '@/lib/api/types';
import type { DateRange } from '@/components/admin/DateRangeFilter';

const QUEUE_REFRESH_MS = 20_000;

export interface OrderLists {
  awaiting: AdminOrderSummary[] | null;
  paid: AdminOrderSummary[] | null;
  abandoned: AdminOrderSummary[] | null;
}

const settledOrEmpty = <T,>(r: PromiseSettledResult<{ content: T[] }>) => (r.status === 'fulfilled' ? r.value.content : []);

/** Stats for the selected range, plus the live order lists (polled). `null` means still loading. */
export function useDashboardData(range: DateRange) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderLists>({ awaiting: null, paid: null, abandoned: null });

  const reloadStats = useCallback(async () => {
    setStats(null);
    setStatsError(null);
    try {
      setStats(await adminStatsApi.stats(range.from, range.to));
    } catch (err) {
      setStatsError(errorMessage(err));
    }
  }, [range.from, range.to]);

  const reloadOrders = useCallback(async () => {
    const [awaiting, paid, abandoned] = await Promise.allSettled([
      adminOrdersApi.list({ status: ['PAYMENT_SUBMITTED'], sort: 'paid_marked', size: 20 }),
      adminOrdersApi.list({ status: ['SUCCESS', 'COMPLETED'], sort: 'confirmed_desc', size: 8 }),
      adminOrdersApi.list({ status: ['ABANDONED'], sort: 'newest', size: 8 }),
    ]);
    setOrders({ awaiting: settledOrEmpty(awaiting), paid: settledOrEmpty(paid), abandoned: settledOrEmpty(abandoned) });
  }, []);

  useEffect(() => {
    void reloadStats();
  }, [reloadStats]);

  useEffect(() => {
    void reloadOrders();
    const id = setInterval(() => void reloadOrders(), QUEUE_REFRESH_MS);
    return () => clearInterval(id);
  }, [reloadOrders]);

  return {
    stats,
    statsError,
    statsLoading: !stats && !statsError,
    orders,
    reloadStats,
    reloadOrders,
  };
}
