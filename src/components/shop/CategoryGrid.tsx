'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import BrushOutlined from '@mui/icons-material/BrushOutlined';
import CleanHandsOutlined from '@mui/icons-material/CleanHandsOutlined';
import FaceRetouchingNaturalOutlined from '@mui/icons-material/FaceRetouchingNaturalOutlined';
import OpacityOutlined from '@mui/icons-material/OpacityOutlined';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined';
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined';
import CategoryOutlined from '@mui/icons-material/CategoryOutlined';
import type { Category } from '@/lib/api/types';
import { SHOP, clampLines } from '@/theme/shop';

const ICONS: Record<string, JSX.Element> = {
  cleansers: <CleanHandsOutlined />,
  toners: <OpacityOutlined />,
  'serums-essences': <WaterDropOutlined />,
  moisturizers: <SpaOutlined />,
  sunscreen: <WbSunnyOutlined />,
  masks: <FaceRetouchingNaturalOutlined />,
  makeup: <BrushOutlined />,
};

const TILE = { xs: 64, md: 84 };

/** Horizontal rail of round category tiles (scrolls on small screens). */
export default function CategoryGrid({ categories }: { categories: Category[] | null }) {
  return (
    // A scrolling row clips overflow on both axes, so the padding leaves room for the hover lift
    // and shadow; the negative margins cancel it out so the row still lines up with the page.
    <Box className="scroll-x" sx={{
      display: 'flex', gap: { xs: 2, md: 3 }, justifyContent: { md: 'space-between' },
      pt: 1.5, pb: 3, px: 2.5, mt: -1.5, mb: -2, mx: -2.5,
    }}>
      {(categories ?? Array.from({ length: 7 }, () => null)).map((c, i) => (c ? (
        <Stack key={c.id} component={Link} href={`/products?category=${c.slug}`} alignItems="center" spacing={1}
          sx={{
            width: { xs: 76, md: 104 }, flexShrink: 0, textAlign: 'center',
            animation: 'cardPopIn .45s cubic-bezier(0.22, 1, 0.36, 1) both',
            animationDelay: `${i * 45}ms`,
            '&:hover .tile': {
              bgcolor: 'primary.main',
              color: '#fff',
              transform: 'translateY(-5px) scale(1.06)',
              boxShadow: '0 12px 24px rgba(255,109,51,.32), 0 0 0 5px rgba(255,109,51,.12)',
            },
            '&:hover .tile svg': { transform: 'scale(1.08)' },
          }}>
          <Box className="tile" sx={{
            width: TILE, height: TILE, borderRadius: '50%', display: 'grid', placeItems: 'center',
            bgcolor: SHOP.tint, color: 'primary.main', border: `1px solid ${SHOP.tintStrong}`,
            transition: 'all .3s cubic-bezier(0.22, 1, 0.36, 1)',
            '& svg': { fontSize: { xs: 26, md: 32 }, transition: 'transform .3s cubic-bezier(0.22, 1, 0.36, 1)' },
          }}>
            {ICONS[c.slug] ?? <CategoryOutlined />}
          </Box>
          <Box>
            <Typography fontWeight={650} fontSize={13.5} lineHeight={1.3} sx={clampLines(2)}>{c.name}</Typography>
            <Typography fontSize={12} color={SHOP.muted}>{c.productCount}</Typography>
          </Box>
        </Stack>
      ) : (
        <Stack key={i} alignItems="center" spacing={1} sx={{ width: { xs: 76, md: 104 }, flexShrink: 0 }}>
          <Skeleton variant="circular" sx={{ width: TILE, height: TILE }} />
          <Skeleton width="70%" />
        </Stack>
      )))}
    </Box>
  );
}
