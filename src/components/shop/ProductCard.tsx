'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddRounded from '@mui/icons-material/AddRounded';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ProductImage from './ProductImage';
import PriceBlock from './PriceBlock';
import CornerSash from './ui/CornerSash';
import { useCart } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import type { Mode, Product } from '@/lib/api/types';
import { SHOP, clampLines } from '@/theme/shop';

/** What the card needs to know about a product in the current buying mode. */
export function productState(product: Product, mode: Mode) {
  const wholesale = mode === 'WHOLESALE';
  const onSale = !wholesale && product.salePrice != null && product.salePrice < product.retailPrice;
  const minQty = wholesale ? product.moq : 1;
  // With options, the stock lives on each option, and an order line is for a single option.
  const stocks = product.variants?.length ? product.variants.map((v) => v.stock) : [product.stock];
  const minUnits = wholesale ? minQty * product.unitsPerBox : 1;
  return {
    wholesale,
    onSale,
    salePct: onSale ? Math.round((1 - product.salePrice! / product.retailPrice) * 100) : 0,
    minQty,
    /** Nothing left at all. */
    soldOut: stocks.every((n) => n <= 0),
    /** Enough left to place the minimum order in this mode (can be false while not sold out). */
    available: stocks.some((n) => n >= minUnits),
  };
}

/** Devices with a real pointer get the slide-up pill; touch screens get a round button that is always shown. */
const HOVER = '@media (hover: hover) and (pointer: fine)';
const TOUCH = '@media (hover: none), (pointer: coarse)';

function Badge({ children, tone }: { children: string; tone: 'sale' | 'dark' }) {
  return (
    <Box component="span" sx={{
      width: 'fit-content', maxWidth: '100%', px: { xs: 0.75, sm: 0.875 }, py: 0.3, borderRadius: SHOP.radius.xs,
      bgcolor: tone === 'sale' ? 'primary.main' : SHOP.ink, color: '#fff',
      fontSize: { xs: 10.5, sm: 11.5 }, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap',
      overflow: 'hidden', textOverflow: 'ellipsis', boxShadow: '0 1px 3px rgba(0,0,0,.08)',
    }}>
      {children}
    </Box>
  );
}

function QuickAdd({ label, onAdd }: { label: string; onAdd: () => void }) {
  return (
    <>
      <Button
        onClick={onAdd}
        variant="contained"
        startIcon={<AddRounded />}
        aria-label={label}
        className="quick-add"
        sx={{
          display: 'none',
          [HOVER]: {
            display: 'inline-flex', position: 'absolute', left: 10, right: 10, bottom: 10, height: 38,
            borderRadius: SHOP.radius.pill, bgcolor: 'rgba(25,26,31,.92)', backdropFilter: 'blur(6px)', fontSize: 13.5,
            opacity: 0, transform: 'translateY(6px)', transition: 'opacity .2s, transform .2s',
            '&:hover': { bgcolor: 'primary.main' }, '&:focus-visible': { opacity: 1, transform: 'none' },
          },
        }}
      >
        {label}
      </Button>
      <IconButton
        onClick={onAdd}
        aria-label={label}
        sx={{
          display: 'none',
          [TOUCH]: {
            display: 'inline-flex', position: 'absolute', right: 8, bottom: 8, width: 40, height: 40,
            bgcolor: '#fff', color: SHOP.ink, boxShadow: '0 2px 10px rgba(25,26,31,.18)',
            '&:active': { bgcolor: 'primary.main', color: '#fff', transform: 'scale(.94)' },
          },
        }}
      >
        <AddRounded />
      </IconButton>
    </>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const t = useTranslations();
  const router = useRouter();
  const mode = useCart((s) => s.mode);
  const add = useCart((s) => s.add);
  const buyEnabled = useShopInfo().buyEnabled !== false;
  const { enqueueSnackbar } = useSnackbar();
  const s = productState(product, mode);
  const href = `/products/${product.id}`;
  const hasVariants = (product.variants?.length ?? 0) > 0;

  const quickAdd = () => {
    if (hasVariants) {
      router.push(href);
      return;
    }
    add(product, s.minQty);
    enqueueSnackbar(t('common.added'), { variant: 'success' });
  };

  return (
    <Stack sx={{
      height: '100%', bgcolor: SHOP.surface, borderRadius: { xs: '14px', sm: SHOP.radius.md }, overflow: 'hidden', border: `1px solid ${SHOP.line}`,
      animation: 'cardPopIn .45s cubic-bezier(0.22, 1, 0.36, 1) both',
      [HOVER]: {
        transition: 'box-shadow .35s cubic-bezier(0.22, 1, 0.36, 1), transform .35s cubic-bezier(0.22, 1, 0.36, 1), border-color .35s ease',
        '& img': { transition: 'transform .6s cubic-bezier(0.22, 1, 0.36, 1)' },
        '&:hover': {
          borderColor: 'rgba(255, 109, 51, 0.38)',
          boxShadow: '0 18px 38px -12px rgba(255, 109, 51, 0.24), 0 8px 20px rgba(25, 26, 31, 0.08)',
          transform: 'translateY(-4px)',
        },
        '&:hover .quick-add': { opacity: 1, transform: 'none' },
        '&:hover img': { transform: 'scale(1.06)' },
        '&:hover .card-shimmer': { animation: 'fantasyShimmer .85s ease-out forwards' },
      },
    }}>
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        <Box component={Link} href={href} aria-label={!s.soldOut ? product.name : `${product.name} · ${t('common.outOfStock')}`}
          sx={{ display: 'block', opacity: s.soldOut ? 0.55 : 1 }}>
          <ProductImage src={product.images[0]} alt={product.name} brand={product.brand} radius={0} />
        </Box>
        <Box
          className="card-shimmer"
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, 0.45) 50%, rgba(255, 215, 195, 0.28) 58%, transparent 72%)',
            transform: 'translateX(-140%) skewX(-22deg)',
          }}
        />

        {/* badges sit top-right so the top-left corner stays free for the out-of-stock sash */}
        <Stack spacing={0.5} alignItems="flex-end"
          sx={{ position: 'absolute', top: { xs: 8, sm: 10 }, right: { xs: 8, sm: 10 }, left: 56, pointerEvents: 'none' }}>
          {s.onSale && s.salePct > 0 && <Badge tone="sale">{`-${s.salePct}%`}</Badge>}
          {s.onSale && product.promoEvent && <Badge tone="dark">{product.promoEvent}</Badge>}
          {s.wholesale && product.wholesaleDiscountPct != null && product.wholesaleDiscountPct > 0 && (
            <Badge tone="sale">{`-${product.wholesaleDiscountPct}%`}</Badge>
          )}
          {s.wholesale && product.wholesalePromoEvent && <Badge tone="dark">{product.wholesalePromoEvent}</Badge>}
          {hasVariants && <Badge tone="dark">{t('product.optionsBadge', { n: product.variants!.length })}</Badge>}
        </Stack>

        {s.soldOut && <CornerSash tone="dark" label={t('common.outOfStock')} />}

        {s.available && buyEnabled && (
          <QuickAdd label={hasVariants ? t('product.chooseOption') : t('common.addToCart')} onAdd={quickAdd} />
        )}
      </Box>

      <Stack spacing={{ xs: 0.25, sm: 0.5 }} sx={{ p: { xs: 1.25, sm: 1.5, md: 2 }, flex: 1 }}>
        <Typography fontSize={{ xs: 10.5, sm: 11.5 }} color={SHOP.muted} fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" noWrap>
          {product.brand}
        </Typography>
        <Typography component={Link} href={href} fontWeight={600} fontSize={{ xs: 13.5, sm: 14.5 }} lineHeight={1.35}
          sx={{ ...clampLines(2), minHeight: '2.7em', '&:hover': { color: 'primary.main' } }}>
          {product.name}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Box sx={{ pt: 0.75 }}><PriceBlock product={product} mode={mode} size="sm" /></Box>
      </Stack>
    </Stack>
  );
}
