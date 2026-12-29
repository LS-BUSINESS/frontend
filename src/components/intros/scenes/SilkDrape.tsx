'use client';

import Box from '@mui/material/Box';
import { Brand, EASE_IN_OUT, Logo, Stage } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const FOLDS = 10;
const STEP_MS = 45;
const MID = (FOLDS - 1) / 2;
const FOLD_MS = REVEAL_MS - Math.floor(MID) * STEP_MS;

/** Pleated silk; the folds are lifted one after another, from the centre to the sides. */
export default function SilkDrape({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  return (
    <>
      {Array.from({ length: FOLDS }, (_, i) => (
        <Box key={i} aria-hidden sx={{
          position: 'absolute', top: 0, height: '102%', left: `${(i * 100) / FOLDS}%`, width: `${100 / FOLDS + 0.15}%`,
          background: 'linear-gradient(90deg, #3d0f1b 0%, #6d2032 28%, #96394c 46%, #742437 62%, #3d0f1b 100%)',
          transform: open ? 'translateY(-101%)' : 'none',
          transition: `transform ${FOLD_MS}ms ${EASE_IN_OUT} ${Math.floor(Math.abs(i - MID)) * STEP_MS}ms`,
        }} />
      ))}
      <Box aria-hidden sx={{
        position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, rgba(45, 8, 18, 0.72) 0%, rgba(45, 8, 18, 0) 58%)',
        opacity: open ? 0 : 1, transition: 'opacity 200ms ease-out',
      }} />
      <Stage open={open}>
        <Logo src={logoUrl} size={132} delay={80} />
        <Brand name={shopName} greeting={greeting} color="#fbe9dc" muted="#ecc9bd" delay={220} />
      </Stage>
    </>
  );
}
