'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { keyframes, type SxProps, type Theme } from '@mui/material/styles';
import { REVEAL_MS } from './types';

export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';

export const rise = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
`;

export const drawLine = keyframes`
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
`;

/** Centred column that fades out as soon as the reveal starts. */
export function Stage({ open, children, sx }: { open: boolean; children: ReactNode; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[{
      position: 'absolute', inset: 0, zIndex: 5, px: 3, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      opacity: open ? 0 : 1, transition: `opacity ${Math.round(REVEAL_MS * 0.4)}ms ease-out`,
    }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {children}
    </Box>
  );
}

/**
 * Shop logo. `blend` drops the image's white background on light scenes;
 * otherwise it sits on a white tile, which also suits an uploaded logo of any colour.
 */
export function Logo({ src, size, blend, round, delay = 0 }: { src: string; size: number; blend?: boolean; round?: boolean; delay?: number }) {
  return (
    <Box sx={{
      width: size, height: size, flexShrink: 0, overflow: 'hidden', borderRadius: round ? '50%' : `${Math.round(size * 0.22)}px`,
      bgcolor: blend ? 'transparent' : '#fff', mixBlendMode: blend ? 'multiply' : 'normal',
      animation: `${rise} 600ms ${EASE_OUT} ${delay}ms both`,
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
    </Box>
  );
}

/** Shop name and greeting. */
export function Brand({ name, greeting, color, muted, delay = 0 }: { name: string; greeting?: string; color: string; muted?: string; delay?: number }) {
  return (
    <Box sx={{ mt: 2.5, maxWidth: 420, animation: `${rise} 600ms ${EASE_OUT} ${delay}ms both` }}>
      <Typography component="p" fontWeight={700} lineHeight={1.25} letterSpacing="0.02em" sx={{ color, fontSize: { xs: 26, sm: 34 } }}>{name}</Typography>
      {greeting && <Typography sx={{ mt: 0.75, color: muted ?? color, fontSize: { xs: 14, sm: 15.5 }, lineHeight: 1.6 }}>{greeting}</Typography>}
    </Box>
  );
}

/** A solid screen with a round hole at (x, y) that grows until the page shows. */
export function Iris({ open, color, x = '50%', y = '50%' }: { open: boolean; color: string; x?: string; y?: string }) {
  return (
    <Box aria-hidden sx={{
      position: 'absolute', left: x, top: y, borderRadius: '50%', transform: 'translate(-50%, -50%)',
      width: open ? '150vmax' : 0, height: open ? '150vmax' : 0, boxShadow: `0 0 0 150vmax ${color}`,
      transition: `width ${REVEAL_MS}ms ${EASE_IN_OUT}, height ${REVEAL_MS}ms ${EASE_IN_OUT}`,
    }} />
  );
}
