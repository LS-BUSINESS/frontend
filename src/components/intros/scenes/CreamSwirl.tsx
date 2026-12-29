'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_IN_OUT, EASE_OUT, Logo, Stage } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

/** Back to front; the front layer leaves first, so the tints show one after another. */
const LAYERS = [
  { color: '#f3c3ab', delay: 160 },
  { color: '#f9d9c8', delay: 80 },
  { color: '#fdeee5', delay: 0 },
];
const LAYER_MS = REVEAL_MS - 160;

const swirl = keyframes`
  from { opacity: 0; transform: scale(0.4) rotate(-70deg); border-radius: 60% 40% 45% 55% / 45% 60% 40% 55%; }
  to { opacity: 1; transform: none; border-radius: 46% 54% 58% 42% / 55% 44% 56% 45%; }
`;

/** Cream wiped upwards in three soft, wavy layers. */
export default function CreamSwirl({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  return (
    <>
      {LAYERS.map((l) => (
        <Box key={l.color} aria-hidden sx={{
          position: 'absolute', inset: 0, bgcolor: l.color, transform: open ? 'translateY(-125%)' : 'none',
          transition: `transform ${LAYER_MS}ms ${EASE_IN_OUT} ${l.delay}ms`,
        }}>
          <Box component="svg" viewBox="0 0 1200 120" preserveAspectRatio="none"
            sx={{ position: 'absolute', top: '99.8%', left: 0, width: '100%', height: '18%', color: l.color }}>
            <path fill="currentColor" d="M0 0H1200V40C1080 110 960 118 820 70C680 22 600 20 470 72C330 128 150 112 0 36Z" />
          </Box>
        </Box>
      ))}
      <Stage open={open}>
        <Box sx={{ position: 'relative', width: 240, height: 240, display: 'grid', placeItems: 'center' }}>
          <Box aria-hidden sx={{
            position: 'absolute', inset: 0, animation: `${swirl} 1000ms ${EASE_OUT} both`,
            background: 'radial-gradient(circle at 34% 28%, #ffffff 0%, #fff8f3 45%, #f9dccc 100%)',
            boxShadow: '0 24px 50px rgba(190, 110, 75, 0.22), inset -14px -18px 36px rgba(236, 170, 140, 0.35)',
          }} />
          <Box sx={{ position: 'relative' }}><Logo src={logoUrl} size={140} blend delay={260} /></Box>
        </Box>
        <Brand name={shopName} greeting={greeting} color="#6b3a26" muted="#8a5f4c" delay={380} />
      </Stage>
    </>
  );
}
