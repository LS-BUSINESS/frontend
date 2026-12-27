'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { useTranslations } from 'next-intl';
import Panel from '@/components/shop/ui/Panel';
import type { PublicOrder } from '@/lib/api/types';
import { dateTime } from '@/lib/format';
import { SHOP } from '@/theme/shop';

/** Created → customer paid → confirmed → completed, with the time each step happened. */
export default function OrderTimeline({ order }: { order: PublicOrder }) {
  const t = useTranslations('order');
  const steps = [
    { label: t('created'), at: order.createdAt },
    { label: t('markedPaid'), at: order.paidMarkedAt },
    { label: t('confirmed'), at: order.confirmedAt },
    { label: t('completed'), at: order.completedAt },
  ];
  const next = steps.findIndex((s) => !s.at);

  return (
    <Panel title={t('timeline')}>
      {steps.map((s, i) => {
        const done = !!s.at;
        const current = i === next;
        return (
          <Stack key={s.label} direction="row" spacing={1.75} useFlexGap alignItems="center" sx={{ position: 'relative', pb: i < steps.length - 1 ? 2.25 : 0 }}>
            {i < steps.length - 1 && (
              <Box sx={{ position: 'absolute', left: 11, top: 26, bottom: 2, width: 2, borderRadius: 1, bgcolor: steps[i + 1].at ? 'success.main' : SHOP.line }} />
            )}
            <Box sx={{
              width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
              bgcolor: done ? 'success.main' : '#fff', color: '#fff',
              border: done ? 0 : `2px solid ${current ? 'currentColor' : SHOP.line}`,
              ...(current && { color: 'primary.main', boxShadow: '0 0 0 4px rgba(255,109,51,.15)' }),
              '& svg': { fontSize: 15 },
            }}>
              {done && <CheckRounded />}
            </Box>
            <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontSize={14} fontWeight={done || current ? 650 : 500} color={done || current ? 'text.primary' : SHOP.muted}>
                {s.label}
              </Typography>
              <Typography fontSize={12.5} color={SHOP.muted} className="mono" sx={{ flexShrink: 0 }}>{s.at ? dateTime(s.at) : '—'}</Typography>
            </Stack>
          </Stack>
        );
      })}
    </Panel>
  );
}
