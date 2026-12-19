'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import type { Mode, Product } from '@/lib/api/types';
import { money } from '@/lib/format';

/** Retail: sale price + crossed old price. Wholesale: lowest box price ("from") + per piece. */
export default function PriceBlock({ product, mode, size = 'md' }: { product: Product; mode: Mode; size?: 'md' | 'lg' }) {
  const t = useTranslations('product');
  const big = size === 'lg';

  if (mode === 'RETAIL') {
    const onSale = product.salePrice != null && product.salePrice < product.retailPrice;
    const pct = onSale ? Math.round((1 - product.salePrice! / product.retailPrice) * 100) : 0;
    return (
      <Stack direction="row" alignItems="baseline" spacing={1} flexWrap="wrap" useFlexGap>
        <Typography className="mono" fontWeight={750} fontSize={big ? 30 : 17} color={onSale ? 'primary.main' : 'text.primary'}>
          {money(product.price)}
        </Typography>
        {onSale && (
          <>
            <Typography className="mono" fontSize={big ? 17 : 13} color="text.secondary" sx={{ textDecoration: 'line-through' }}>
              {money(product.retailPrice)}
            </Typography>
            {big && (
              <Typography fontSize={13} fontWeight={700} color="success.main">
                {t('save', { pct })}
              </Typography>
            )}
          </>
        )}
      </Stack>
    );
  }

  const perPiece = product.wholesaleFromPrice / Math.max(1, product.unitsPerBox);
  return (
    <Stack spacing={0.25}>
      <Stack direction="row" alignItems="baseline" spacing={0.75} flexWrap="wrap" useFlexGap>
        {product.tiers.length > 1 && (
          <Typography fontSize={big ? 14 : 12} color="text.secondary">
            {t('from')}
          </Typography>
        )}
        <Typography className="mono" fontWeight={750} fontSize={big ? 30 : 17}>
          {money(product.wholesaleFromPrice)}
        </Typography>
        <Typography fontSize={big ? 14 : 12} color="text.secondary">
          {t('perBox')}
        </Typography>
      </Stack>
      <Typography fontSize={big ? 13 : 11.5} color="text.secondary">
        ≈ <span className="mono">{money(perPiece)}</span> {t('perPiece')} · {t('unitsPerBox', { n: product.unitsPerBox })}
      </Typography>
    </Stack>
  );
}
