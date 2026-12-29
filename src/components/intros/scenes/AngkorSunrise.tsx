'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_IN_OUT, EASE_OUT, Logo } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const DARK = '#4a2433';
const sunUp = keyframes`from { transform: translate(-50%, 78%); } to { transform: translate(-50%, 0); }`;

/** One lotus-bud tower: tiers narrowing to a spire. (x, base y, scale) */
function Tower({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-26 0V-40H-22V-50H-25C-26 -62 -23 -70 -20 -76H-22C-22 -88 -19 -95 -15 -101H-17C-16 -112 -13 -118 -9 -123H-10C-9 -132 -5 -138 -2 -142L0 -164L2 -142C5 -138 9 -132 10 -123H9C13 -118 16 -112 17 -101H15C19 -95 22 -88 22 -76H20C23 -70 26 -62 25 -50H22V-40H26V0Z"
    />
  );
}

/** Sunrise behind the temple; sky and ground then part. */
export default function AngkorSunrise({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  const leave = (to: string) => ({ transform: open ? `translateY(${to})` : 'none', transition: `transform ${REVEAL_MS}ms ${EASE_IN_OUT}` });
  return (
    <>
      <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', background: 'linear-gradient(180deg, #f9c9a7 0%, #fbdcb4 38%, #ffeccb 72%, #ffd9a0 100%)', ...leave('-101%') }}>
        <Box aria-hidden sx={{
          position: 'absolute', left: '50%', bottom: '20%', height: '32%', maxHeight: 340, aspectRatio: '1', borderRadius: '50%',
          background: 'linear-gradient(180deg, #ff7a45 0%, #ffb35c 100%)', boxShadow: '0 0 110px 34px rgba(255, 150, 80, 0.45)',
          animation: `${sunUp} 1150ms ${EASE_OUT} both`,
        }} />
        <Box sx={{ position: 'absolute', top: { xs: '10%', sm: '8%' }, left: 0, right: 0, px: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Logo src={logoUrl} size={92} round delay={120} />
          <Brand name={shopName} greeting={greeting} color={DARK} muted="#7a4a4c" delay={260} />
        </Box>
      </Box>
      <Box aria-hidden sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '18%', bgcolor: DARK, ...leave('320%') }}>
        <Box component="svg" viewBox="0 0 800 200" fill={DARK} sx={{ position: 'absolute', left: '50%', bottom: '97%', width: { xs: 620, sm: 860 }, transform: 'translateX(-50%)' }}>
          <Tower x={400} y={160} s={0.95} />
          <Tower x={318} y={166} s={0.72} />
          <Tower x={482} y={166} s={0.72} />
          <Tower x={222} y={176} s={0.58} />
          <Tower x={578} y={176} s={0.58} />
          <path d="M282 200V146H518V200ZM190 200V164H610V200ZM40 200V182H48V176H752V182H760V200ZM372 146V136H428V146Z" />
        </Box>
      </Box>
    </>
  );
}
