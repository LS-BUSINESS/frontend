'use client';

import Box from '@mui/material/Box';
import { Brand, Logo, Stage } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const COLS = 8;
const ROWS = 6;
const TILE_MS = 320;
const STEP_MS = (REVEAL_MS - TILE_MS) / (COLS + ROWS - 2);
const TINTS = ['#fde9e1', '#fbdcd0', '#f8cdbd', '#fdf1eb', '#f5bfab'];

/** Tiles in blush shades that fold away from the top-left corner to the bottom-right. */
export default function BlushMosaic({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  return (
    <>
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, bgcolor: open ? 'transparent' : TINTS[1], display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          return (
            <Box key={i} sx={{
              bgcolor: TINTS[(col * 2 + row * 3) % TINTS.length],
              transform: open ? 'perspective(600px) rotateY(90deg) scale(0.6)' : 'none', opacity: open ? 0 : 1,
              transition: `transform ${TILE_MS}ms ease-in ${(col + row) * STEP_MS}ms, opacity ${TILE_MS}ms ease-in ${(col + row) * STEP_MS}ms`,
            }} />
          );
        })}
      </Box>
      <Stage open={open}>
        <Box sx={{ bgcolor: '#fff', borderRadius: '28px', px: { xs: 3, sm: 6 }, py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 24px 60px rgba(170, 90, 60, 0.18)' }}>
          <Logo src={logoUrl} size={140} delay={60} />
          <Brand name={shopName} greeting={greeting} color="#7a3f2a" muted="#8d6556" delay={200} />
        </Box>
      </Stage>
    </>
  );
}
