import { shopApi } from '@/lib/api/public';
import type { Mode, Product } from '@/lib/api/types';
import { productState } from './ProductCard';

const FETCH_SIZE = 48;

async function fetchBuyable(mode: Mode, featured?: true): Promise<Product[]> {
  const page = await shopApi.products({ featured, sort: 'newest', size: FETCH_SIZE, mode });
  return page.content.filter((p) => productState(p, mode).available);
}

/** Big HOT panel: only products the admin marked as HOT (the `featured` flag). */
export const fetchHot = (mode: Mode) => fetchBuyable(mode, true);

/** "New & in stock" strip: the newest products that can be bought in this mode, HOT or not. */
export const fetchNew = (mode: Mode) => fetchBuyable(mode);
