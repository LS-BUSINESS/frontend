import type { Category, Page, Product } from './api/types';

function backendBase(): string {
  const raw =
    process.env.BACKEND_URL ||
    process.env.INTERNAL_API_URL ||
    (process.env.NODE_ENV === 'production' ? 'http://backend:8080' : 'http://127.0.0.1:8080');
  return raw.replace(/\/$/, '');
}

async function fetchJson<T>(path: string, revalidateSeconds = 300): Promise<T | null> {
  try {
    const res = await fetch(`${backendBase()}${path}`, {
      next: { revalidate: revalidateSeconds },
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
