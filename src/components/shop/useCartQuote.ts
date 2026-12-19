'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { shopApi } from '@/lib/api/public';
import type { CartQuote, Mode, PriceError } from '@/lib/api/types';
import { toCartRequest, useCart, useCartLines } from '@/store/cart';
import { money } from '@/lib/format';

const KNOWN_CODES = new Set([
  'BELOW_MOQ', 'OUT_OF_STOCK', 'UNAVAILABLE', 'INVALID_QTY', 'NOT_FOUND', 'MIN_ORDER_NOT_MET', 'EMPTY_CART',
]);
const MONEY_PARAMS = new Set(['minimum', 'shortBy', 'total']);

/** Server-side price check for the current (or specified) cart, debounced (prices are never computed on the client). */
export function useCartQuote(delay = 350, modeOverride?: Mode) {
  const storeMode = useCart((s) => s.mode);
  const mode = modeOverride ?? storeMode;
  const lines = useCartLines(mode);
  const key = useMemo(() => JSON.stringify(toCartRequest(lines)), [lines]);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const items = JSON.parse(key) as ReturnType<typeof toCartRequest>;
    if (items.length === 0) {
      setQuote(null);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    const timer = setTimeout(() => {
      shopApi
        .priceCheck(mode, items)
        .then((q) => {
          if (!alive) return;
          setQuote(q);
          setFailed(false);
        })
        .catch(() => alive && setFailed(true))
        .finally(() => alive && setLoading(false));
    }, delay);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [key, mode, delay, nonce]);

  return { quote, loading, failed, retry: () => setNonce((n) => n + 1), mode, lines };
}

/** Translates a pricing error code from the API, falling back to the server's message. */
export function usePriceErrorText() {
  const t = useTranslations('cart');
  return (e: PriceError) => {
    if (!KNOWN_CODES.has(e.code)) return e.message;
    const params: Record<string, string | number> = {};
    Object.entries(e.params ?? {}).forEach(([k, v]) => {
      params[k] = MONEY_PARAMS.has(k) && typeof v === 'number' ? money(v) : String(v);
    });
    try {
      return t(`err_${e.code}` as 'err_BELOW_MOQ', params);
    } catch {
      return e.message;
    }
  };
}
