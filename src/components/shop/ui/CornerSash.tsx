'use client';

import Box from '@mui/material/Box';
import { SHOP } from '@/theme/shop';

const ANGLE_DEG = 65;
const TAN = Math.tan((ANGLE_DEG * Math.PI) / 180);

/** `cut` = where the band meets the top edge (px from the left); it meets the left edge at cut × tan 65°. */
const SIZES = {
  sm: { cut: 28, thickness: 20, fontSize: 10, length: 130 },
  md: { cut: 44, thickness: 26, fontSize: 11, length: 180 },
} as const;

const TONES = {
  hot: { bg: 'primary.main', fg: '#fff' },
  new: { bg: SHOP.fresh, fg: '#fff' },
  dark: { bg: SHOP.ink, fg: '#fff' },
} as const;

/**
 * Diagonal ribbon across the top-left corner, tilted -65deg (steeply from the left edge up to the top edge).
 * It is centred on the middle of that corner cut and longer than needed: the parent must be `position:
 * relative; overflow: hidden` so both ends are trimmed at its edges.
 */
export default function CornerSash({ label, tone, size = 'md' }: { label: string; tone: keyof typeof TONES; size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  const c = TONES[tone];
  const centerX = s.cut / 2;
  const centerY = (s.cut * TAN) / 2;

  return (
    <Box aria-hidden sx={{
      position: 'absolute', zIndex: 2, width: s.length, height: s.thickness,
      left: centerX - s.length / 2, top: centerY - s.thickness / 2,
      transform: `rotate(-${ANGLE_DEG}deg)`, display: 'grid', placeItems: 'center', pointerEvents: 'none',
      bgcolor: c.bg, color: c.fg, boxShadow: '0 2px 8px rgba(0,0,0,.18)',
      fontSize: s.fontSize, fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap',
    }}>
      {label}
    </Box>
  );
}
