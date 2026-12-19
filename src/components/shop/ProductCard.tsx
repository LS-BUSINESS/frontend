'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddShoppingCartOutlined from '@mui/icons-material/AddShoppingCartOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import ProductImage from './ProductImage';
import PriceBlock from './PriceBlock';
import { useCart } from '@/store/cart';
import type { Product } from '@/lib/api/types';

export default function ProductCard({ product }: { product: Product }) {
  const t = useTranslations();
  const mode = useCart((s) => s.mode);
  const add = useCart((s) => s.add);
  const { enqueueSnackbar } = useSnackbar();
  const onSale = mode === 'RETAIL' && product.salePrice != null && product.salePrice < product.retailPrice;
  const pct = onSale ? Math.round((1 - product.salePrice! / product.retailPrice) * 100) : 0;
  const minQty = mode === 'WHOLESALE' ? product.moq : 1;
  const available = mode === 'WHOLESALE' ? product.stock >= product.moq * product.unitsPerBox : product.stock > 0;

  const quickAdd = () => {
    add(product, minQty);
    enqueueSnackbar(t('common.added'), { variant: 'success' });
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform .2s ease, box-shadow .2s ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 28px rgba(16,24,40,0.10)' },
      }}
    >
      <Box component={Link} href={`/products/${product.id}`} sx={{ position: 'relative', p: 1.25, pb: 0 }}>
        <ProductImage src={product.images[0]} alt={product.name} brand={product.brand} />
        <Stack direction="row" spacing={0.75} sx={{ position: 'absolute', top: 18, left: 18 }}>
          {onSale && <Chip size="small" color="primary" label={`-${pct}%`} />}
          {mode === 'WHOLESALE' && (
            <Chip size="small" label={t('product.moqBadge', { n: product.moq })}
              sx={{ bgcolor: '#191a1f', color: '#fff' }} />
          )}
          {!available && <Chip size="small" label={t('common.outOfStock')} sx={{ bgcolor: '#fff' }} />}
        </Stack>
      </Box>
      <Stack sx={{ p: 1.75, pt: 1.5, flex: 1 }} spacing={0.75}>
        <Typography fontSize={12} color="text.secondary" fontWeight={600} letterSpacing={0.3}>
          {product.brand}
        </Typography>
        <Typography
          component={Link}
          href={`/products/${product.id}`}
          fontWeight={600}
          fontSize={14.5}
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 42,
            '&:hover': { color: 'primary.main' },
          }}
        >
          {product.name}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={1}>
          <PriceBlock product={product} mode={mode} />
          <Tooltip title={t('common.addToCart')}>
            <span>
              <IconButton
                onClick={quickAdd}
                disabled={!available}
                aria-label={t('common.addToCart')}
                sx={{ bgcolor: '#191a1f', color: '#fff', '&:hover': { bgcolor: 'primary.main' }, '&.Mui-disabled': { bgcolor: '#e5e7eb' } }}
              >
                <AddShoppingCartOutlined fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>
    </Card>
  );
}
