'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddShoppingCartOutlined from '@mui/icons-material/AddShoppingCartOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import PriceBlock from './PriceBlock';
import ProductImage from './ProductImage';
import CornerSash from './ui/CornerSash';
import { productState } from './ProductCard';
import { fetchHot } from './highlights';
import type { Mode, Product } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { SHOP, clampLines } from '@/theme/shop';

const SLIDES = 5;
const INTERVAL_MS = 6000;
const SWIPE_PX = 40;
const HEIGHT = { xs: 250, sm: 280, md: 320 };

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Products marked HOT in the admin. `null` while loading. */
function useSpotlight(mode: Mode) {
  const [items, setItems] = useState<Product[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchHot(mode)
      .then((list) => alive && setItems(shuffle(list).slice(0, SLIDES)))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [mode]);
  return items;
}

/** Index that advances on a timer (restarting after any manual change) unless paused. */
function useAutoIndex(count: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [count]);
  useEffect(() => {
    if (paused || count < 2) return undefined;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [index, paused, count]);
  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);
  return { index, setIndex, go };
}

function Slide({ product, mode, active }: { product: Product; mode: Mode; active: boolean }) {
  const t = useTranslations();
  const router = useRouter();
  const add = useCart((s) => s.add);
  const { enqueueSnackbar } = useSnackbar();
  const href = `/products/${product.id}`;
  const hasVariants = (product.variants?.length ?? 0) > 0;
  const focusable = active ? undefined : -1;

  const addToCart = () => {
    // The option has to be picked on the product page first.
    if (hasVariants) {
      router.push(href);
      return;
    }
    add(product, productState(product, mode).minQty);
    enqueueSnackbar(t('common.added'), { variant: 'success' });
  };

  return (
    <Box aria-hidden={!active}
      sx={{
        position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '65fr 35fr',
        opacity: active ? 1 : 0, transform: active ? 'none' : 'translateX(16px)', visibility: active ? 'visible' : 'hidden',
        transition: 'opacity .6s ease, transform .6s ease, visibility .6s',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}>
      <Stack justifyContent="center" sx={{ p: { xs: 2, sm: 3, md: 5 }, pl: { xs: 4, sm: 4, md: 6 }, minWidth: 0 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography fontSize={{ xs: 10.5, md: 12 }} fontWeight={700} letterSpacing="0.08em" textTransform="uppercase" color="primary.main" noWrap>
            {product.brand}
          </Typography>
          {product.promoEvent && (
            <Box component="span" sx={{ px: 0.9, py: 0.2, borderRadius: SHOP.radius.xs, bgcolor: 'primary.main', color: '#fff', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
              {product.promoEvent}
            </Box>
          )}
        </Stack>
        <Typography component={Link} href={href} tabIndex={focusable} fontWeight={800} letterSpacing="-0.02em" lineHeight={1.2}
          sx={{ fontSize: { xs: 17, sm: 22, md: 28 }, mt: 0.5, ...clampLines(2), '&:hover': { color: 'primary.main' } }}>
          {product.name}
        </Typography>
        {(product.description || product.categoryName) && (
          <Typography color={SHOP.muted} fontSize={{ xs: 12.5, md: 14.5 }} lineHeight={1.6}
            sx={{ mt: { xs: 0.75, md: 1.25 }, ...clampLines(2), '@media (min-width:600px)': clampLines(3) }}>
            {product.description || product.categoryName}
          </Typography>
        )}
        <Box sx={{ mt: { xs: 1.25, md: 2 } }}><PriceBlock product={product} mode={mode} size="sm" /></Box>
        <Stack direction="row" spacing={1} sx={{ mt: { xs: 1.5, md: 2.5 } }}>
          <Button variant="contained" onClick={addToCart} tabIndex={focusable} startIcon={<AddShoppingCartOutlined />}
            sx={{ borderRadius: SHOP.radius.pill, px: { xs: 1.75, md: 2.5 }, fontSize: { xs: 12.5, md: 14 }, whiteSpace: 'nowrap' }}>
            {hasVariants ? t('product.chooseOption') : t('common.addToCart')}
          </Button>
          <Button component={Link} href={href} tabIndex={focusable} variant="outlined" color="inherit"
            sx={{ borderRadius: SHOP.radius.pill, display: { xs: 'none', sm: 'inline-flex' }, whiteSpace: 'nowrap' }}>
            {t('common.shopNow')}
          </Button>
        </Stack>
      </Stack>

      <Box component={Link} href={href} tabIndex={-1} aria-hidden
        sx={{
          display: 'grid', placeItems: 'center', p: { xs: 1.5, md: 3 }, minWidth: 0,
          background: `radial-gradient(90% 70% at 50% 45%, #fff 0%, ${SHOP.tint} 65%, ${SHOP.tintStrong} 100%)`,
        }}>
        <Box sx={{ width: '100%', maxWidth: 260, borderRadius: SHOP.radius.md, overflow: 'hidden', boxShadow: SHOP.shadow.lift }}>
          <ProductImage src={product.images[0]} alt="" brand={product.brand} radius={0} />
        </Box>
      </Box>
    </Box>
  );
}

/** Rotating product card (65% text, 35% photo); dots and swipe instead of arrows. */
export default function ProductSpotlight() {
  const t = useTranslations('home');
  const mode = useCart((s) => s.mode);
  const items = useSpotlight(mode);
  const [paused, setPaused] = useState(false);
  const { index, setIndex, go } = useAutoIndex(items?.length ?? 0, paused);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false); // a swipe must not also click the link it ended on

  if (items === null) return <Skeleton variant="rounded" sx={{ height: HEIGHT, borderRadius: SHOP.radius.lg }} />;
  if (items.length === 0) return null;

  const onPointerDown = (e: PointerEvent) => { startX.current = e.clientX; };
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    swiped.current = Math.abs(dx) > SWIPE_PX;
    if (swiped.current) go(dx < 0 ? 1 : -1);
  };

  return (
    <Box component="section" aria-roledescription="carousel" aria-label={`${t('hot')} · ${t('spotlight')}`}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onClickCapture={(e) => {
        if (!swiped.current) return;
        swiped.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      sx={{
        position: 'relative', height: HEIGHT, overflow: 'hidden', touchAction: 'pan-y',
        bgcolor: SHOP.surface, border: `1px solid ${SHOP.line}`, borderRadius: SHOP.radius.lg, boxShadow: SHOP.shadow.soft,
      }}>
      {items.map((p, i) => <Slide key={p.id} product={p} mode={mode} active={i === index} />)}

      {/* small ribbon on phones/tablets, full size on desktop; `contents` keeps it positioned on the card */}
      <Box sx={{ display: { xs: 'contents', md: 'none' } }}><CornerSash tone="hot" size="sm" label={t('hot')} /></Box>
      <Box sx={{ display: { xs: 'none', md: 'contents' } }}><CornerSash tone="hot" label={t('hot')} /></Box>

      {items.length > 1 && (
        <Stack direction="row" spacing={0.75} sx={{ position: 'absolute', bottom: { xs: 10, md: 16 }, left: { xs: 16, sm: 24, md: 40 } }}>
          {items.map((p, i) => (
            <Box key={p.id} component="button" type="button" aria-label={`${i + 1} / ${items.length}`} aria-current={i === index}
              onClick={() => setIndex(i)}
              sx={{
                width: i === index ? 24 : 8, height: 8, p: 0, border: 0, borderRadius: 4, cursor: 'pointer',
                bgcolor: i === index ? 'primary.main' : SHOP.line, transition: 'all .3s',
              }} />
          ))}
        </Stack>
      )}
    </Box>
  );
}
