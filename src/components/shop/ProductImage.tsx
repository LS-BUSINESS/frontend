'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { assetUrl } from '@/lib/config';

const palettes = [
  ['#fff1eb', '#ffd9c7'],
  ['#eef2ff', '#dbe3ff'],
  ['#ecfdf5', '#cdf5e1'],
  ['#fdf2f8', '#fbd5e8'],
  ['#fefce8', '#fcefb4'],
  ['#f0f9ff', '#cde9fb'],
];

/** Product photo, or a soft gradient placeholder with the brand name when there is no image. */
export default function ProductImage({
  src,
  alt,
  brand,
  ratio = '1 / 1',
  radius = 2,
}: {
  src?: string | null;
  alt: string;
  brand?: string;
  ratio?: string;
  radius?: number;
}) {
  const [failed, setFailed] = useState(false);
  const url = assetUrl(src);
  const seed = (brand || alt).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const [from, to] = palettes[seed % palettes.length];

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: ratio,
        borderRadius: radius,
        overflow: 'hidden',
        background: `linear-gradient(145deg, ${from}, ${to})`,
      }}
    >
      {url && !failed ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', p: 2, textAlign: 'center' }}>
          <Box>
            <Box
              sx={{
                width: 44,
                height: 64,
                mx: 'auto',
                mb: 1,
                borderRadius: '12px 12px 8px 8px',
                bgcolor: 'rgba(255,255,255,0.75)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.06)',
                position: 'relative',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: -10,
                  left: 12,
                  width: 20,
                  height: 12,
                  borderRadius: 1,
                  bgcolor: '#191a1f',
                },
              }}
            />
            <Typography fontSize={12} fontWeight={700} color="rgba(25,26,31,0.65)" letterSpacing={0.5}>
              {(brand || '').toUpperCase()}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
