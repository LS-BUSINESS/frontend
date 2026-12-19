'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import Panel from '@/components/shop/ui/Panel';
import type { PublicOrder } from '@/lib/api/types';
import { money } from '@/lib/format';
import { SHOP } from '@/theme/shop';

function TotalRow({ label, value, tone }: { label: string; value: string; tone?: 'discount' | 'total' }) {
  const total = tone === 'total';
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline">
      <Typography fontWeight={total ? 800 : 400} color={total ? 'text.primary' : SHOP.muted}>{label}</Typography>
      <Typography className="mono" fontWeight={total ? 800 : 500} fontSize={total ? 24 : 15} color={tone === 'discount' ? 'success.main' : undefined}>
        {value}
      </Typography>
    </Stack>
  );
}

/** Ordered lines (name, qty × unit price, subtotal) and the totals. */
export default function OrderItems({ order }: { order: PublicOrder }) {
  const t = useTranslations();
  const wholesale = order.mode === 'WHOLESALE';
  const unit = wholesale ? t('common.box') : t('common.pcs');

  return (
    <Panel title={t('order.items')}>
      <Stack divider={<Divider sx={{ borderColor: SHOP.line }} />}>
        {order.items.map((it, i) => (
          <Stack key={i} direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ py: 1.5 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontSize={14.5} fontWeight={600} lineHeight={1.4}>{it.productName}</Typography>
              <Typography fontSize={12.5} color={SHOP.muted} className="mono" sx={{ mt: 0.25 }}>
                {it.qty} {unit} × {money(it.unitPrice)}
                {wholesale && <Box component="span" sx={{ fontFamily: 'inherit' }}> · {t('product.unitsPerBox', { n: it.unitsPerBox })}</Box>}
              </Typography>
            </Box>
            <Typography className="mono" fontWeight={700} sx={{ flexShrink: 0 }}>{money(it.subtotal)}</Typography>
          </Stack>
        ))}
      </Stack>

      <Stack spacing={1} sx={{ mt: 1.5, pt: 2, borderTop: `1px dashed ${SHOP.line}` }}>
        <TotalRow label={t('cart.subtotal')} value={money(order.subtotal)} />
        {order.discount > 0 && <TotalRow label={t('cart.tierDiscount')} value={`−${money(order.discount)}`} tone="discount" />}
        <TotalRow label={t('cart.total')} value={money(order.total)} tone="total" />
      </Stack>
    </Panel>
  );
}
