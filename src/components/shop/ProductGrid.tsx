'use client';

import Grid from '@mui/material/Grid2';
import ProductCard from './ProductCard';
import ProductGridSkeleton, { PRODUCT_COLUMNS, type GridColumns } from './ProductGridSkeleton';
import type { Product } from '@/lib/api/types';

/** Responsive product grid; `null` products render the matching skeleton. */
export default function ProductGrid({ products, columns = PRODUCT_COLUMNS, skeletonCount = 8 }: {
  products: Product[] | null;
  columns?: GridColumns;
  skeletonCount?: number;
}) {
  if (products === null) return <ProductGridSkeleton count={skeletonCount} columns={columns} />;
  return (
    <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
      {products.map((p) => (
        <Grid key={p.id} size={columns}>
          <ProductCard product={p} />
        </Grid>
      ))}
    </Grid>
  );
}
