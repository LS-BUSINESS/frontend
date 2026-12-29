'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_IN_OUT, EASE_OUT, Logo, Stage } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const BRONZE = '#84634a';
const draw = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const part = keyframes`from { height: 0; } to { height: 340px; }`;

/** A line is drawn across the screen, splits in two, and the logo appears between the halves. */
export default function FineLine({ open, shopName, logoUrl }: IntroSceneProps) {
  const half = (side: 'top' | 'bottom') => (
    <Box sx={{
      position: 'absolute', left: 0, right: 0, [side]: 0, height: '50.1%', bgcolor: '#fffdfb',
      transform: open ? `translateY(${side === 'top' ? -101 : 101}%)` : 'none', transition: `transform ${REVEAL_MS}ms ${EASE_IN_OUT}`,
    }} />
  );
  const rule = { position: 'absolute', left: 0, right: 0, height: '1.5px', bgcolor: BRONZE, animation: `${draw} 480ms ${EASE_IN_OUT} both` };
  return (
    <>
      {half('top')}
      {half('bottom')}
      <Stage open={open} sx={{ px: 0 }}>
        <Box sx={{ position: 'relative', width: '100%', height: 340, overflow: 'hidden', animation: `${part} 620ms ${EASE_OUT} 440ms both` }}>
          <Box sx={{ ...rule, top: 0 }} />
          <Box sx={{ ...rule, bottom: 0 }} />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Logo src={logoUrl} size={210} blend delay={480} />
            <Box sx={{ mt: -1.5 }}><Brand name={shopName} color={BRONZE} delay={600} /></Box>
          </Box>
        </Box>
      </Stage>
    </>
  );
}
