'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ProductImage from '@/components/shop/ProductImage';
import { money } from '@/lib/format';
import type { TopProduct } from '@/lib/api/types';
import SectionCard, { EmptyNote } from '@/components/admin/SectionCard';
import { SERIES } from './chartStyle';

const LIMIT = 10;

function ProductRow({ product, rank, max }: { product: TopProduct; rank: number; max: number }) {
  const share = max > 0 ? (product.revenue / max) * 100 : 0;
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 0.75 }}>
      <Typography className="mono" fontSize={12} fontWeight={700} color={rank <= 3 ? 'text.primary' : 'text.disabled'} sx={{ width: 18, textAlign: 'right', flexShrink: 0 }}>
        {rank}
      </Typography>
      <Box sx={{ width: 36, height: 36, flexShrink: 0 }}>
        <ProductImage src={product.imageUrl} alt={product.name} radius={1.5} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
          <Tooltip title={product.name} placement="top-start" enterDelay={500}>
            <Typography fontSize={13} fontWeight={600} noWrap>{product.name}</Typography>
          </Tooltip>
          <Typography className="mono" fontSize={13} fontWeight={700} sx={{ flexShrink: 0 }}>{money(product.revenue)}</Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
          <Box sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: '#f1f1f4', overflow: 'hidden' }}>
            <Box sx={{ width: `${share}%`, height: '100%', bgcolor: SERIES[0], borderRadius: 2 }} />
          </Box>
          <Typography fontSize={11.5} color="text.secondary" sx={{ flexShrink: 0, minWidth: 44, textAlign: 'right' }}>{product.qty} sold</Typography>
        </Stack>
      </Box>
    </Stack>
  );
}

/** Ranked list of best sellers by paid revenue, with a bar scaled to the #1 product. */
export default function TopProductsCard({ products, loading }: { products: TopProduct[]; loading: boolean }) {
  const top = products.slice(0, LIMIT);
  const max = top[0]?.revenue ?? 0;

  return (
    <SectionCard title={`Top ${LIMIT} products`} subtitle="By paid revenue">
      {loading ? (
        <Stack spacing={1.25}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} variant="rounded" height={40} />)}</Stack>
      ) : top.length === 0 ? (
        <EmptyNote icon={<Inventory2Outlined />}>No products sold in this period</EmptyNote>
      ) : (
        <Box sx={{ maxHeight: 360, overflowY: 'auto', mr: -1, pr: 1 }}>
          {top.map((p, i) => <ProductRow key={`${p.productId ?? p.name}-${i}`} product={p} rank={i + 1} max={max} />)}
        </Box>
      )}
    </SectionCard>
  );
}
