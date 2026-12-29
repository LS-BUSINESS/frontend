'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, Iris, Logo, Stage } from '../shared';
import type { IntroSceneProps } from '../types';

const fall = keyframes`
  0% { transform: translateY(-60vh) scale(0.9, 1.15); opacity: 1; }
  88% { transform: translateY(0) scale(0.95, 1.1); opacity: 1; }
  100% { transform: translateY(14px) scale(1.7, 0.2); opacity: 0; }
`;
const ripple = keyframes`
  from { transform: scale(0.15); opacity: 0.9; }
  to { transform: scale(1); opacity: 0; }
`;

/** A drop of serum lands in the middle; the ripples bring up the logo, then the pool opens. */
export default function SerumDrop({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  return (
    <>
      <Iris open={open} color="#f8e3bf" />
      <Stage open={open}>
        <Box sx={{ position: 'relative', width: 170, height: 170, display: 'grid', placeItems: 'center' }}>
          {[0, 130, 260].map((delay) => (
            <Box key={delay} aria-hidden sx={{
              position: 'absolute', inset: -190, borderRadius: '50%', border: '2px solid #c98a2b',
              animation: `${ripple} 1100ms ease-out ${440 + delay}ms both`,
            }} />
          ))}
          <Box component="svg" aria-hidden viewBox="0 0 60 84" sx={{ position: 'absolute', width: 48, animation: `${fall} 460ms cubic-bezier(0.55, 0, 0.9, 0.5) both` }}>
            <path d="M30 2C30 2 4 38 4 56A26 26 0 0 0 56 56C56 38 30 2 30 2Z" fill="#d9962f" />
            <path d="M16 54C16 46 21 36 25 30" fill="none" stroke="#fff3d6" strokeWidth="5" strokeLinecap="round" />
          </Box>
          <Logo src={logoUrl} size={150} round delay={470} />
        </Box>
        <Brand name={shopName} greeting={greeting} color="#5e3c0c" muted="#7d5c2b" delay={580} />
      </Stage>
    </>
  );
}
