'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_IN_OUT, Logo } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const SIZE = 180;
const lift = keyframes`from { transform: rotateX(0deg); } to { transform: rotateX(168deg); }`;
const settle = keyframes`from { transform: translateY(-50px); } to { transform: translateY(50px); }`;

const GOLD = 'linear-gradient(140deg, #f7e2bd 0%, #d8a765 45%, #b27a3c 100%)';
const disc = { position: 'absolute', inset: 0, borderRadius: '50%', p: '9px', background: GOLD, backfaceVisibility: 'hidden' } as const;

/** The lid lifts to show the logo in the mirror, then the view passes through it. */
export default function CompactMirror({ open, shopName, logoUrl }: IntroSceneProps) {
  return (
    <Box sx={{
      position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(circle at 50% 42%, #fbe9e3 0%, #efc6bb 100%)',
      opacity: open ? 0 : 1, transition: `opacity ${REVEAL_MS * 0.6}ms ease-in ${REVEAL_MS * 0.35}ms`,
    }}>
      <Box sx={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        transform: open ? 'scale(9)' : 'none', transformOrigin: '50% calc(50% + 25px)', transition: `transform ${REVEAL_MS}ms ${EASE_IN_OUT}`,
      }}>
        <Box sx={{ position: 'relative', width: SIZE, height: SIZE, perspective: '900px', animation: `${settle} 800ms ${EASE_IN_OUT} 200ms both` }}>
          {/* base with the mirror */}
          <Box sx={{ ...disc, boxShadow: '0 26px 44px rgba(130, 60, 40, 0.28)' }}>
            <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', display: 'grid', placeItems: 'center', bgcolor: '#fff' }}>
              <Logo src={logoUrl} size={144} round />
            </Box>
          </Box>
          {/* lid: engraved outside, pressed powder inside */}
          <Box aria-hidden sx={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: '50% 0', animation: `${lift} 800ms ${EASE_IN_OUT} 200ms both` }}>
            <Box sx={{ ...disc, display: 'grid', placeItems: 'center' }}>
              <Box component="svg" viewBox="-50 -50 100 100" sx={{ width: '72%' }} fill="none" stroke="#8f5c28" strokeWidth="1.4">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -6C-11 -20 -9 -34 0 -44C9 -34 11 -20 0 -6Z" />)}
              </Box>
            </Box>
            <Box sx={{ ...disc, transform: 'rotateX(180deg)' }}>
              <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #f9cdbd, #e9a48f)' }} />
            </Box>
          </Box>
        </Box>
        <Box sx={{ mt: 8, textAlign: 'center' }}><Brand name={shopName} color="#7a3b2b" delay={620} /></Box>
      </Box>
    </Box>
  );
}
