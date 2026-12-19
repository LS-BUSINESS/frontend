'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import ProductImage from '@/components/shop/ProductImage';
import type { Product } from '@/lib/api/types';
import { SHOP } from '@/theme/shop';

/** Large image with thumbnails (beside it on desktop, below it on phones). */
export default function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const images = product.images.length ? product.images : [null];
  const multiple = images.length > 1;

  return (
    <Stack direction={{ xs: 'column-reverse', md: 'row' }} spacing={1.5}>
      {multiple && (
        <Stack direction={{ xs: 'row', md: 'column' }} spacing={1} className="scroll-x" sx={{ flexShrink: 0 }}>
          {images.map((src, i) => (
            <ButtonBase key={i} onClick={() => setIndex(i)} aria-label={`${product.name} ${i + 1}`} aria-current={i === index}
              sx={{
                width: { xs: 64, md: 76 }, flexShrink: 0, borderRadius: SHOP.radius.sm, overflow: 'hidden',
                outline: i === index ? '2px solid' : `1px solid ${SHOP.line}`, outlineColor: i === index ? 'primary.main' : SHOP.line,
                outlineOffset: 2, opacity: i === index ? 1 : 0.7, transition: 'opacity .15s', '&:hover': { opacity: 1 },
              }}>
              <ProductImage src={src} alt="" brand={product.brand} radius={0} />
            </ButtonBase>
          ))}
        </Stack>
      )}
      <Box sx={{ flex: 1, borderRadius: SHOP.radius.lg, overflow: 'hidden', border: `1px solid ${SHOP.line}`, bgcolor: '#fff' }}>
        <ProductImage src={images[index]} alt={product.name} brand={product.brand} radius={0} />
      </Box>
    </Stack>
  );
}
