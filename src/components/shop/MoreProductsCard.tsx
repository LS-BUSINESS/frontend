'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { useTranslations } from 'next-intl';
import ProductImage from './ProductImage';
import type { Product } from '@/lib/api/types';
import { SHOP } from '@/theme/shop';

const MAX_SHOWN_COUNT = 99;

/** "12+" style count, capped at "99+". */
export const moreLabel = (n: number) => `${Math.min(n, MAX_SHOWN_COUNT)}+`;

/** Last cell of a capped grid: a collage of the hidden products and their count, linking to the full list. */
export default function MoreProductsCard({ count, previews, href }: { count: number; previews: Product[]; href: string }) {
  const t = useTranslations();
  const tiles = Array.from({ length: 4 }, (_, i) => previews[i] ?? null);

  return (
    <Stack component={Link} href={href} aria-label={`${t('home.viewAll')} · ${t('products.results', { count })}`}
      sx={{
        height: '100%', bgcolor: SHOP.surface, borderRadius: { xs: '14px', sm: SHOP.radius.md }, overflow: 'hidden', border: `1px solid ${SHOP.line}`,
        '@media (hover: hover) and (pointer: fine)': {
          transition: 'box-shadow .25s ease, transform .25s ease',
          '&:hover': { boxShadow: SHOP.shadow.lift, transform: 'translateY(-2px)' },
          '&:hover .more-arrow': { transform: 'translateX(3px)' },
        },
      }}>
      {/* same square as a product photo, so the card lines up with its neighbours */}
      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px', bgcolor: SHOP.line }}>
        {tiles.map((p, i) => (
          <Box key={p?.id ?? `empty-${i}`} sx={{ overflow: 'hidden', bgcolor: SHOP.tint }}>
            {p && <ProductImage src={p.images[0]} alt="" brand={p.brand} radius={0} />}
          </Box>
        ))}
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(25,26,31,.55)', backdropFilter: 'blur(1.5px)' }}>
          <Typography className="mono" color="#fff" fontWeight={800} letterSpacing="-0.03em" fontSize={{ xs: 34, md: 44 }}>
            {moreLabel(count)}
          </Typography>
        </Box>
      </Box>

      <Stack spacing={{ xs: 0.25, sm: 0.5 }} sx={{ p: { xs: 1.25, sm: 1.5, md: 2 }, flex: 1 }}>
        <Typography fontSize={{ xs: 10.5, sm: 11.5 }} color={SHOP.muted} fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" noWrap>
          {t('products.results', { count })}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minHeight: '2.7em' }}>
          <Typography fontWeight={700} fontSize={{ xs: 13.5, sm: 14.5 }} color="primary.main">{t('home.viewAll')}</Typography>
          <ArrowForward className="more-arrow" sx={{ fontSize: 17, color: 'primary.main', transition: 'transform .2s' }} />
        </Stack>
      </Stack>
    </Stack>
  );
}
