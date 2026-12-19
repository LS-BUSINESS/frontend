'use client';

import Grid from '@mui/material/Grid2';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import MoreProductsCard from './MoreProductsCard';
import ProductCard from './ProductCard';
import ProductGridSkeleton, { PRODUCT_COLUMNS } from './ProductGridSkeleton';
import type { Product } from '@/lib/api/types';

const ROWS = 2;

/** Cards per row at the current width; must match PRODUCT_COLUMNS (12 / 6, 12 / 4, 12 / 3). */
function usePerRow() {
  const md = useMediaQuery((th: Theme) => th.breakpoints.up('md'));
  const sm = useMediaQuery((th: Theme) => th.breakpoints.up('sm'));
  return md ? 4 : sm ? 3 : 2;
}

/**
 * Never more than two rows. When `total` products exist but not all are shown,
 * the last cell becomes a "+N" card leading to `moreHref`.
 */
export default function CappedProductGrid({ products, total, pool, moreHref }: {
  /** Products to show first, in order (e.g. featured). `null` while loading. */
  products: Product[] | null;
  /** How many products the full list (behind `moreHref`) has. */
  total: number;
  /** Other products, used for the "+N" card's preview photos. */
  pool: Product[];
  moreHref: string;
}) {
  const perRow = usePerRow();
  const slots = perRow * ROWS;

  if (products === null) return <ProductGridSkeleton count={slots} />;

  const fitsAll = products.length <= slots && total <= products.length;
  const shown = fitsAll ? products : products.slice(0, slots - 1);
  const hidden = Math.max(0, total - shown.length);
  const shownIds = new Set(shown.map((p) => p.id));
  const previews = pool.filter((p) => !shownIds.has(p.id)).concat(products.slice(shown.length)).slice(0, 4);

  return (
    <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
      {shown.map((p) => (
        <Grid key={p.id} size={PRODUCT_COLUMNS}>
          <ProductCard product={p} />
        </Grid>
      ))}
      {hidden > 0 && (
        <Grid size={PRODUCT_COLUMNS}>
          <MoreProductsCard count={hidden} previews={previews} href={moreHref} />
        </Grid>
      )}
    </Grid>
  );
}
