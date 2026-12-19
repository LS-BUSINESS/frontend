'use client';

import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { usePriceErrorText } from '@/components/shop/useCartQuote';
import { money } from '@/lib/format';
import type { CartQuote } from '@/lib/api/types';
import { SHOP } from '@/theme/shop';

export default function OrderSummary({ quote, loading, children }: { quote: CartQuote | null; loading: boolean; children?: ReactNode }) {
  const t = useTranslations('cart');
  const errText = usePriceErrorText();
  const row = (label: string, value: string, strong = false, color?: string) => (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline">
      <Typography color={strong ? 'text.primary' : 'text.secondary'} fontWeight={strong ? 700 : 400}>{label}</Typography>
      <Typography className="mono" fontWeight={strong ? 800 : 500} fontSize={strong ? 22 : 15} color={color}>{value}</Typography>
    </Stack>
  );
  return (
    <Card sx={{ p: 3, position: { md: 'sticky' }, top: 170, borderRadius: SHOP.radius.lg, borderColor: SHOP.line }}>
      <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>{t('summary')}</Typography>
      {quote === null ? (
        <Stack spacing={1}><Skeleton /><Skeleton /><Skeleton height={40} /></Stack>
      ) : (
        <Stack spacing={1.25} sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity .2s' }}>
          {row(t('subtotal'), money(quote.subtotal))}
          {quote.discount > 0 && row(t('tierDiscount'), `−${money(quote.discount)}`, false, 'success.main')}
          <Divider />
          {row(t('total'), money(quote.total), true)}
          {quote.mode === 'WHOLESALE' && quote.minimumOrderTotal > 0 && (
            <Box>
              <Typography fontSize={12.5} color="text.secondary" sx={{ mb: 0.5 }}>
                {t('minOrder', { min: money(quote.minimumOrderTotal) })}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, (quote.total / quote.minimumOrderTotal) * 100)}
                color={quote.total >= quote.minimumOrderTotal ? 'success' : 'primary'}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Box>
          )}
          {quote.errors.map((e) => (
            <Alert key={e.code} severity="warning" sx={{ borderRadius: 3 }}>{errText(e)}</Alert>
          ))}
        </Stack>
      )}
      {children}
      <Typography fontSize={12} color="text.secondary" sx={{ mt: 2 }}>{t('priceNote')}</Typography>
    </Card>
  );
}
