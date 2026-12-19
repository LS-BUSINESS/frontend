'use client';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import type { Tier } from '@/lib/api/types';
import { money } from '@/lib/format';

/** 1–4 boxes $X | 5–9 boxes $Y | 10+ boxes $Z — highlights the tier of the current quantity. */
export default function TierTable({ tiers, unitsPerBox, activeQty }: { tiers: Tier[]; unitsPerBox: number; activeQty?: number }) {
  const t = useTranslations('product');
  if (!tiers.length) return null;
  const isActive = (tier: Tier) =>
    activeQty != null && activeQty >= tier.minBoxes && (tier.maxBoxes == null || activeQty <= tier.maxBoxes);

  return (
    <Box sx={{ border: '1px solid #ececf0', borderRadius: 3, overflow: 'hidden' }}>
      <Typography fontWeight={700} fontSize={14} sx={{ px: 2, py: 1.25, bgcolor: '#fafafb', borderBottom: '1px solid #ececf0' }}>
        {t('tierTitle')}
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('tierRange')}</TableCell>
            <TableCell align="right">{t('tierPrice')}</TableCell>
            <TableCell align="right">{t('tierPerPiece')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tiers.map((tier) => {
            const active = isActive(tier);
            return (
              <TableRow key={tier.minBoxes} sx={active ? { bgcolor: 'rgba(255,109,51,0.08)' } : undefined}>
                <TableCell sx={{ fontWeight: active ? 700 : 500 }}>
                  {tier.maxBoxes == null
                    ? t('tierBoxesPlus', { min: tier.minBoxes })
                    : t('tierBoxes', { min: tier.minBoxes, max: tier.maxBoxes })}
                </TableCell>
                <TableCell align="right" className="mono" sx={{ fontWeight: 700, color: active ? 'primary.main' : undefined }}>
                  {money(tier.unitPrice)}
                </TableCell>
                <TableCell align="right" className="mono" sx={{ color: 'text.secondary' }}>
                  {money(tier.unitPrice / Math.max(1, unitsPerBox))}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}
