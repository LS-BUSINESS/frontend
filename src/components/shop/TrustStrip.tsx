'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined';
import QrCode2Outlined from '@mui/icons-material/QrCode2Outlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import { useTranslations } from 'next-intl';
import { SHOP, stripIconSx, stripSx } from '@/theme/shop';

/** Four short reasons to buy, shown under the hero. */
export default function TrustStrip() {
  const t = useTranslations();
  const items = [
    { icon: <VerifiedOutlined />, title: t('home.supplierBenefit2') },
    { icon: <QrCode2Outlined />, title: t('home.supplierBenefit3') },
    { icon: <ShoppingBagOutlined />, title: `${t('mode.retail')} · ${t('mode.retailHint')}` },
    { icon: <Inventory2Outlined />, title: `${t('mode.wholesale')} · ${t('mode.wholesaleHint')}` },
  ];

  return (
    <Box sx={{ ...stripSx, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: { xs: 1, md: 0 } }}>
      {items.map((i, idx) => (
        <Stack key={idx} direction="row" spacing={1.25} alignItems="center"
          sx={{ px: { xs: 1, md: 2.5 }, py: { xs: 1, md: 2 }, borderLeft: { md: idx ? `1px solid ${SHOP.line}` : 0 } }}>
          <Box sx={stripIconSx}>
            {i.icon}
          </Box>
          <Typography fontSize={{ xs: 12.5, md: 13.5 }} fontWeight={600} lineHeight={1.35}>{i.title}</Typography>
        </Stack>
      ))}
    </Box>
  );
}
