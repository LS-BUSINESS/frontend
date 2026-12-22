'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import ProductImage from './ProductImage';
import CornerSash from './ui/CornerSash';
import { productState } from './ProductCard';
import { shopApi } from '@/lib/api/public';
import type { Mode, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { money } from '@/lib/format';
import { SHOP, clampLines, stripSx } from '@/theme/shop';

const FETCH_SIZE = 48;
const SECONDS_PER_ITEM = 5;
/** Same row height as a trust-strip item, so the two strips line up. */
const HEIGHT = 68;
/** Short lists are repeated so one copy is wider than the screen and the loop has no gap. */
const MIN_ITEMS = 8;

const isPromo = (p: Product) => Boolean(p.onPromotion) || (p.salePrice != null && p.salePrice < p.retailPrice);

/** Active promotion / discounted products that can be bought right now. `null` while loading. */
function useRecentInStock(mode: Mode) {
  const [items, setItems] = useState<Product[] | null>(null);
  useEffect(() => {
    let alive = true;
    shopApi.products({ sort: 'newest', size: FETCH_SIZE, mode })
      .then((page) => alive && setItems(page.content.filter((p) => isPromo(p) && productState(p, mode).available)))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [mode]);
  return items;
}

function TickerItem({ product, mode, hidden }: { product: Product; mode: Mode; hidden?: boolean }) {
  const t = useTranslations();
  const pct = product.salePrice != null && product.retailPrice > 0
    ? Math.round((1 - product.salePrice / product.retailPrice) * 100)
    : 0;
  const badgeText = product.promoEvent || (pct > 0 ? `-${pct}%` : t('home.hot'));
  const price = mode === 'WHOLESALE' ? `${money(product.wholesaleFromPrice)} ${t('product.perBox')}` : money(product.price);

  return (
    <Box component={Link} href={`/products/${product.id}`} aria-hidden={hidden} tabIndex={hidden ? -1 : undefined}
      sx={{
        display: 'flex', alignItems: 'center', gap: 1.25, flexShrink: 0, height: HEIGHT, px: 2,
        borderRight: `1px solid ${SHOP.line}`, '&:hover .name': { color: 'primary.main' },
      }}>
      <Box component="span" sx={{
        px: 0.875, py: 0.25, borderRadius: SHOP.radius.xs, fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap',
        bgcolor: 'primary.main', color: '#fff',
      }}>
        {badgeText}
      </Box>
      <Box sx={{ maxWidth: 220 }}>
        <Typography className="name" fontSize={13.5} fontWeight={600} lineHeight={1.3} sx={{ ...clampLines(1), transition: 'color .15s' }}>
          {product.name}
        </Typography>
        <Typography fontSize={12} color={SHOP.muted} className="mono" noWrap>{price}</Typography>
      </Box>
      <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: SHOP.radius.sm, overflow: 'hidden', border: `1px solid ${SHOP.line}` }}>
        <ProductImage src={product.images[0]} alt="" brand={product.brand} radius={0} />
      </Box>
    </Box>
  );
}

/** Auto-scrolling strip of newly added / in-stock products. Hidden when there is nothing to show. */
export default function RecentTicker() {
  const t = useTranslations('home');
  const mode = useCart((s) => s.mode);
  const items = useRecentInStock(mode);

  if (items === null) return <Skeleton variant="rounded" height={HEIGHT + 10} sx={{ borderRadius: SHOP.radius.lg }} />;
  if (items.length === 0) return null;

  const repeat = Math.ceil(MIN_ITEMS / items.length);
  const track = Array.from({ length: repeat }, (_, r) => items.map((p) => ({ p, key: `${r}-${p.id}` }))).flat();

  return (
    <Box component="section" aria-label={`${t('hot')} · ${t('tickerTitle')}`}
      sx={{ ...stripSx, position: 'relative', display: 'flex', alignItems: 'stretch', overflow: 'hidden' }}>
      <CornerSash tone="hot" size="sm" label={t('hot')} />
      {/* left padding clears the sash; on phones only that gap remains */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1.25, flexShrink: 0, height: HEIGHT,
        pl: { xs: 4.5, md: 5.5 }, pr: { xs: 0, sm: 2, md: 2.5 }, borderRight: { sm: `1px solid ${SHOP.line}` },
      }}>
        <Typography fontSize={13.5} fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' }, whiteSpace: 'nowrap' }}>
          {t('tickerTitle')}
        </Typography>
      </Box>

      <Box sx={{
        flex: 1, minWidth: 0, overflow: 'hidden', position: 'relative',
        // soft fade at both edges of the moving strip
        maskImage: 'linear-gradient(90deg, transparent 0, #000 24px, #000 calc(100% - 24px), transparent 100%)',
        '@media (prefers-reduced-motion: reduce)': { overflowX: 'auto' },
      }}>
        <Box sx={{
          display: 'flex', width: 'max-content',
          animation: `ticker-scroll ${track.length * SECONDS_PER_ITEM}s linear infinite`,
          '&:hover, &:focus-within': { animationPlayState: 'paused' },
          '@keyframes ticker-scroll': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}>
          {/* two identical halves make the loop seamless; repeats are hidden from screen readers and keyboard */}
          {track.map(({ p, key }, i) => <TickerItem key={key} product={p} mode={mode} hidden={i >= items.length} />)}
          {track.map(({ p, key }) => <TickerItem key={`copy-${key}`} product={p} mode={mode} hidden />)}
        </Box>
      </Box>
    </Box>
  );
}
