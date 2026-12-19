'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import type { Mode, Product } from '@/lib/api/types';
import { money } from '@/lib/format';

type Size = 'sm' | 'md' | 'lg';

/** Font sizes per size; `sm` (product cards) shrinks on phones. */
const FONT = {
  sm: { price: { xs: 15, sm: 17 }, old: { xs: 11.5, sm: 13 }, label: { xs: 11, sm: 12 }, note: { xs: 11, sm: 11.5 } },
  md: { price: 17, old: 13, label: 12, note: 11.5 },
  lg: { price: 30, old: 17, label: 14, note: 13 },
} as const;

/**
 * Retail: sale price + crossed old price. Wholesale: lowest box price ("from") + per piece.
 * `sm` is for product cards: on phones it drops "N pcs per box" to keep the line short.
 */
export default function PriceBlock({ product, mode, size = 'md' }: { product: Product; mode: Mode; size?: Size }) {
  const t = useTranslations('product');
  const big = size === 'lg';
  const f = FONT[size];

  if (mode === 'RETAIL') {
    const onSale = product.salePrice != null && product.salePrice < product.retailPrice;
    const pct = onSale ? Math.round((1 - product.salePrice! / product.retailPrice) * 100) : 0;
    return (
      <Stack direction="row" alignItems="baseline" columnGap={1} flexWrap="wrap" useFlexGap>
        <Typography className="mono" fontWeight={750} fontSize={f.price} color={onSale ? 'primary.main' : 'text.primary'}>
          {money(product.price)}
        </Typography>
        {onSale && (
          <>
            <Typography className="mono" fontSize={f.old} color="text.secondary" sx={{ textDecoration: 'line-through' }}>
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
      <Stack direction="row" alignItems="baseline" columnGap={0.75} flexWrap="wrap" useFlexGap>
        {product.tiers.length > 1 && (
          <Typography fontSize={f.label} color="text.secondary">
            {t('from')}
          </Typography>
        )}
        <Typography className="mono" fontWeight={750} fontSize={f.price}>
          {money(product.wholesaleFromPrice)}
        </Typography>
        <Typography fontSize={f.label} color="text.secondary">
          {t('perBox')}
        </Typography>
      </Stack>
      <Typography fontSize={f.note} color="text.secondary">
        ≈ <span className="mono">{money(perPiece)}</span> {t('perPiece')}
        <Box component="span" sx={{ display: size === 'sm' ? { xs: 'none', sm: 'inline' } : 'inline' }}>
          {' · '}{t('unitsPerBox', { n: product.unitsPerBox })}
        </Box>
      </Typography>
    </Stack>
  );
}
