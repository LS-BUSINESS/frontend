'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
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

const icons: Record<string, JSX.Element> = {
  cleansers: <CleanHandsOutlined />,
  toners: <OpacityOutlined />,
  'serums-essences': <WaterDropOutlined />,
  moisturizers: <SpaOutlined />,
  sunscreen: <WbSunnyOutlined />,
  masks: <FaceRetouchingNaturalOutlined />,
  makeup: <BrushOutlined />,
};

export default function CategoryGrid({ categories }: { categories: Category[] | null }) {
  return (
    <Box
      className="scroll-x"
      sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: { xs: '42%', sm: '24%', md: '1fr' }, gap: 1.5, pb: 1 }}
    >
      {(categories ?? Array.from({ length: 7 }, () => null)).map((c, i) =>
        c ? (
          <Box
            key={c.id}
            component={Link}
            href={`/products?category=${c.slug}`}
            sx={{
              border: '1px solid #ececf0',
              borderRadius: 3,
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
              transition: 'all .2s',
              '&:hover': { borderColor: 'primary.main', boxShadow: '0 8px 20px rgba(255,109,51,.12)' },
            }}
          >
            <Box sx={{ width: 42, height: 42, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: '#fff1eb', color: 'primary.main' }}>
              {icons[c.slug] ?? <CategoryOutlined />}
            </Box>
            <Box>
              <Typography fontWeight={650} fontSize={14}>
                {c.name}
              </Typography>
              <Typography fontSize={12} color="text.secondary">
                {c.productCount}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Skeleton key={i} variant="rounded" height={112} sx={{ borderRadius: 3 }} />
        ),
      )}
    </Box>
  );
}
