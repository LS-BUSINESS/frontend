'use client';

import { useEffect, useState } from 'react';
import { shopApi } from '@/lib/api/public';
import type { Category } from '@/lib/api/types';

let cache: Promise<Category[]> | null = null;

/** Categories are shared by the header nav, home page and filters: fetch once per page load. */
export function useCategories(): Category[] | null {
  const [categories, setCategories] = useState<Category[] | null>(null);

  useEffect(() => {
    let alive = true;
    cache ??= shopApi.categories().catch(() => {
      cache = null; // let the next mount retry
      return [];
    });
    cache.then((c) => alive && setCategories(c));
    return () => {
      alive = false;
    };
  }, []);

  return categories;
}
