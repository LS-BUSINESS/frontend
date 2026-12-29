'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_OUT, Iris, Logo, Stage, drawLine, rise } from '../shared';
import type { IntroSceneProps } from '../types';

const GOLD = '#e3bd76';
/** Outer petals first, so the centre petal closes the flower. */
const PETALS = [-78, 78, -52, 52, -26, 26, 0];
const fillIn = keyframes`from { fill-opacity: 0; } to { fill-opacity: 0.16; }`;

/** Lotus drawn petal by petal; the page opens from its heart. */
export default function GoldenLotus({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  return (
    <>
      <Iris open={open} color="#123a30" />
      <Stage open={open}>
        <Box component="svg" aria-hidden viewBox="-150 -150 300 156" sx={{ overflow: 'visible', width: { xs: 260, sm: 320 } }}>
          {PETALS.map((angle, i) => (
            <Box key={angle} component="path" transform={`rotate(${angle})`} pathLength={1}
              d="M0 0C-34 -40 -32 -92 0 -136C32 -92 34 -40 0 0Z" fill={GOLD} stroke={GOLD} strokeWidth="2" strokeLinejoin="round"
              sx={{
                strokeDasharray: '1 2', fillOpacity: 0.16,
                animation: `${drawLine} 620ms ${EASE_OUT} ${i * 60}ms both, ${fillIn} 400ms ease-out ${360 + i * 60}ms both`,
              }} />
          ))}
        </Box>
        {/* the logo sits in the heart of the flower */}
        <Box sx={{ position: 'relative', mt: '-62px', p: '3px', borderRadius: '50%', bgcolor: GOLD, animation: `${rise} 600ms ${EASE_OUT} 300ms both` }}>
          <Logo src={logoUrl} size={112} round delay={300} />
        </Box>
        <Brand name={shopName} greeting={greeting} color="#f6e4bf" muted="#b9d0c4" delay={360} />
      </Stage>
    </>
  );
}
