'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { shopApi, type ProductQuery } from '@/lib/api/public';
import type { Page, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';

export const PAGE_SIZE = 200;

const num = (v: string | null) => (v ? Number(v) : undefined);

/** Product list state lives in the URL; this reads it, fetches the page and offers `update` / `clear`. */
export function useProductQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const mode = useCart((s) => s.mode);

  const query: ProductQuery = useMemo(() => ({
    category: params.get('category') || undefined,
    brand: params.get('brand') || undefined,
    search: params.get('search') || undefined,
    minPrice: num(params.get('minPrice')),
    maxPrice: num(params.get('maxPrice')),
    sort: (params.get('sort') as ProductQuery['sort']) || 'newest',
    page: Math.max(0, Number(params.get('page') || '1') - 1),
    size: PAGE_SIZE,
    mode,
  }), [params, mode]);

  const [data, setData] = useState<Page<Product> | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(false);
    shopApi.products(query).then((d) => alive && setData(d)).catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [query, attempt]);

  /** Set or remove URL params; any change other than `page` goes back to page 1. */
  const update = useCallback((changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }, [params, pathname, router]);

  const clear = useCallback(() => router.push(pathname), [pathname, router]);

  const hasFilters = !!(query.category || query.brand || query.search || query.minPrice || query.maxPrice);

  return { query, data, error, retry: () => setAttempt((a) => a + 1), update, clear, hasFilters };
}
