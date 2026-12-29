'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddShoppingCartOutlined from '@mui/icons-material/AddShoppingCartOutlined';
import { useSnackbar } from 'notistack';
import { useTranslations } from 'next-intl';
import QuantityPicker from '@/components/shop/QuantityPicker';
import TierTable from '@/components/shop/TierTable';
import Panel from '@/components/shop/ui/Panel';
import type { Product, ProductVariant } from '@/lib/api/types';
import { useCart } from '@/store/cart';
import { useShopInfo } from '@/store/shop';
import { money } from '@/lib/format';

const LOW_STOCK = 20;

/** Price per unit for `qty` in the current mode (wholesale uses the matching box tier). */
function unitPriceFor(product: Product, wholesale: boolean, qty: number, variant?: ProductVariant | null) {
  const retailUnit = variant ? variant.price : product.price;
  if (!wholesale) return retailUnit;
  const tiers = product.tiers;
  const tier = tiers.find((x) => qty >= x.minBoxes && (x.maxBoxes == null || qty <= x.maxBoxes))
    ?? (tiers.length && qty > tiers[tiers.length - 1].minBoxes ? tiers[tiers.length - 1] : undefined);
  return tier?.unitPrice ?? tiers[0]?.unitPrice ?? retailUnit * product.unitsPerBox;
}

/** Wholesale tiers (highlighting the chosen quantity), quantity, line total and add to cart. */
export default function PurchasePanel({
  product,
  variant,
}: {
  product: Product;
  variant?: ProductVariant | null;
}) {
  const t = useTranslations();
  const mode = useCart((s) => s.mode);
  const add = useCart((s) => s.add);
  const shop = useShopInfo();
  const { enqueueSnackbar } = useSnackbar();

  const buyEnabled = shop.buyEnabled !== false;
  const wholesale = mode === 'WHOLESALE';
  const hasVariants = (product.variants?.length ?? 0) > 0;
  const effectiveStock = hasVariants ? (variant?.stock ?? 0) : product.stock;
  const minQty = wholesale ? product.moq : 1;
  const maxQty = wholesale ? Math.floor(effectiveStock / product.unitsPerBox) : effectiveStock;
  const available = (!hasVariants || !!variant) && maxQty >= minQty;
  const [qty, setQty] = useState(minQty);
  useEffect(() => setQty(minQty), [minQty, variant?.id]);

  const total = unitPriceFor(product, wholesale, qty, variant) * qty;
  const unitLabel = wholesale ? t('common.box') : t('common.pcs');

  const addToCart = () => {
    add(product, qty, undefined, variant ?? null);
    enqueueSnackbar(t('common.added'), {
      variant: 'success',
      action: <Button component={Link} href="/cart" size="small" sx={{ color: '#fff' }}>{t('common.viewCart')}</Button>,
    });
  };

  return (
    <Panel>
      {wholesale && (
        <Box sx={{ mb: 2.5 }}><TierTable tiers={product.tiers} unitsPerBox={product.unitsPerBox} activeQty={qty} /></Box>
      )}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-end" spacing={2}>
        <Box>
          <Typography fontSize={13} fontWeight={600} color="text.secondary" sx={{ mb: 0.75 }}>
            {wholesale ? t('product.quantityBoxes') : t('product.quantity')}
          </Typography>
          <QuantityPicker value={qty} onChange={setQty} min={minQty} max={Math.max(minQty, maxQty)} />
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography fontSize={13} fontWeight={600} color="text.secondary">{t('product.lineTotal')}</Typography>
          <Typography className="mono" fontWeight={800} fontSize={26} letterSpacing="-0.02em">{money(total)}</Typography>
        </Box>
      </Stack>

      {(wholesale || (available && maxQty < LOW_STOCK)) && (
        <Stack direction="row" spacing={2} sx={{ mt: 1.5 }}>
          {wholesale && <Typography fontSize={12.5} color="text.secondary">{t('product.minQtyHint', { n: product.moq })}</Typography>}
          {available && maxQty < LOW_STOCK && (
            <Typography fontSize={12.5} fontWeight={600} color="warning.dark">{t('product.stockLeft', { n: `${maxQty} ${unitLabel}` })}</Typography>
          )}
        </Stack>
      )}

      {!buyEnabled && (
        <Alert severity="info" sx={{ mt: 2, borderRadius: '12px' }}>
          Ordering is temporarily paused by the store owner. Please check back soon or contact us on Telegram.
        </Alert>
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mt: 2.5 }}>
        <Button fullWidth size="large" variant="contained" startIcon={<AddShoppingCartOutlined />} disabled={!available || !buyEnabled} onClick={addToCart}
          sx={{ borderRadius: '999px', flex: 2 }}>
          {!buyEnabled ? 'Ordering paused' : available ? t('common.addToCart')
            : effectiveStock > 0 ? t('product.notEnoughForBoxes', { n: minQty }) : t('common.outOfStock')}
        </Button>
        <Button fullWidth size="large" variant="outlined" color="inherit" component={Link} href="/cart" sx={{ borderRadius: '999px', flex: 1 }}>
          {t('common.viewCart')}
        </Button>
      </Stack>
    </Panel>
  );
}
