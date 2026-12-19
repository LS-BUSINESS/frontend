'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { shopApi } from '@/lib/api/public';
import { toApiError } from '@/lib/api/client';
import type { OrderStatusResponse, PublicOrder } from '@/lib/api/types';

const OPEN: PublicOrder['status'][] = ['PENDING', 'PAYMENT_SUBMITTED'];

/**
 * Loads an order with its access token and polls its status while it is still open.
 * Polling pauses while the tab is hidden and resumes (with an immediate check) when it is visible again.
 */
export function useLiveOrder(orderNumber: string, token: string | null, pollMs = 5000) {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const orderRef = useRef<PublicOrder | null>(null);
  orderRef.current = order;

  const load = useCallback(async () => {
    if (!token) {
      setNotFound(true);
      return;
    }
    try {
      const o = await shopApi.order(orderNumber, token);
      setOffset(new Date(o.serverTime).getTime() - Date.now());
      setOrder(o);
      setError(null);
    } catch (err) {
      const e = toApiError(err);
      if (e.status === 404 || e.status === 400) setNotFound(true);
      else setError(e.message);
    }
  }, [orderNumber, token]);

  const applyStatus = useCallback((s: OrderStatusResponse) => {
    setOffset(new Date(s.serverTime).getTime() - Date.now());
    setOrder((o) => (o ? {
      ...o,
      status: s.status,
      expiresAt: s.expiresAt,
      paidMarkedAt: s.paidMarkedAt,
      confirmedAt: s.confirmedAt,
      telegramLinked: s.telegramLinked,
    } : o));
  }, []);

  const refreshStatus = useCallback(async () => {
    if (!token || !orderRef.current) return;
    try {
      const s = await shopApi.orderStatus(orderNumber, token);
      const before = orderRef.current?.status;
      applyStatus(s);
      // reload the full order when it reaches a new final-ish state (confirmed / completed timestamps)
      if (before !== s.status && !OPEN.includes(s.status)) void load();
    } catch {
      /* transient: the next poll retries */
    }
  }, [orderNumber, token, applyStatus, load]);

  useEffect(() => {
    void load();
  }, [load]);

  const open = order ? OPEN.includes(order.status) : false;
  useEffect(() => {
    if (!open) return;
    let id: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (id === null) id = setInterval(() => void refreshStatus(), pollMs);
    };
    const stop = () => {
      if (id !== null) clearInterval(id);
      id = null;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else {
        void refreshStatus();
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [open, pollMs, refreshStatus]);

  return { order, notFound, error, serverOffsetMs: offset, reload: load, refreshStatus, applyStatus };
}
