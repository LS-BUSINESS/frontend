import { cache } from 'react';
import { headers } from 'next/headers';
import type { Category, Page, Product, ShopInfo } from './api/types';

const FALLBACK_PUBLIC_URL = 'https://lsbeauty.shop';

function backendBase(): string {
  const raw =
    process.env.BACKEND_URL ||
    process.env.INTERNAL_API_URL ||
    (process.env.NODE_ENV === 'production' ? 'http://backend:8080' : 'http://127.0.0.1:8080');
  return raw.replace(/\/$/, '');
}

/**
 * Resolves the real public origin at request time (never falls back to http://localhost in production).
 * Priority: runtime SITE_URL env -> NEXT_PUBLIC_SITE_URL -> forwarded host header -> https://lsbeauty.shop.
 */
export function getPublicSiteUrl(): string {
  const envUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/$/, '');
  if (envUrl && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envUrl)) {
    return envUrl;
  }
  try {
    const h = headers();
    const host = (h.get('x-forwarded-host') || h.get('host') || '').split(',')[0].trim();
    if (host && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
      const proto = (h.get('x-forwarded-proto') || 'https').split(',')[0].trim();
      return `${proto}://${host}`;
    }
  } catch {
    // headers() is unavailable during static prerender; fall through to env/default
  }
  return envUrl || FALLBACK_PUBLIC_URL;
}

async function fetchJson<T>(path: string, revalidateSeconds = 300): Promise<T | null> {
  try {
    const res = await fetch(`${backendBase()}${path}`, {
      ...(revalidateSeconds > 0 ? { next: { revalidate: revalidateSeconds } } : { cache: 'no-store' as const }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchSeoProduct(id: string): Promise<Product | null> {
  if (!/^\d+$/.test(id)) return null;
  return fetchJson<Product>(`/api/products/${encodeURIComponent(id)}`, 120);
}

export async function fetchSeoProducts(): Promise<Product[]> {
  const page = await fetchJson<Page<Product>>('/api/products?size=200&sort=newest', 300);
  return page?.content ?? [];
}

export async function fetchSeoCategories(): Promise<Category[]> {
  return (await fetchJson<Category[]>('/api/categories', 600)) ?? [];
}

export interface SeoHomeData {
  categories: Category[];
  featured: Product[];
  total: number;
  pool: Product[];
}

/** Server-side data for the homepage so search crawlers receive real categories & products in the initial HTML. */
export async function fetchSeoHomeData(): Promise<SeoHomeData> {
  const [categories, featuredPage, newestPage] = await Promise.all([
    fetchJson<Category[]>('/api/categories', 120),
    fetchJson<Page<Product>>('/api/products?featured=true&sort=featured&size=8&mode=RETAIL', 120),
    fetchJson<Page<Product>>('/api/products?sort=newest&size=12&mode=RETAIL', 120),
  ]);
  const pool = newestPage?.content ?? [];
  const featuredList = featuredPage?.content ?? [];
  return {
    categories: categories ?? [],
    featured: featuredList.length ? featuredList : pool.slice(0, 8),
    total: newestPage?.totalElements ?? pool.length,
    pool,
  };
}

/**
 * Shop info for the first paint (intro, name, logo, template, banners). Fetched once per request and never cached
 * across requests: a stale copy would show the old look first and then switch to the current one.
 */
export const fetchShopInfo = cache((): Promise<ShopInfo | null> => fetchJson<ShopInfo>('/api/shop', 0));
