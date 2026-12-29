'use client';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { Brand, EASE_IN_OUT, EASE_OUT, Logo, Stage, drawLine } from '../shared';
import { REVEAL_MS, type IntroSceneProps } from '../types';

const RED = '#c4303f';
const LAG_MS = 130;
const turnUp = keyframes`from { transform: translateY(96px); } to { transform: none; }`;

/** The bullet turns up and signs under the shop name; a band of the same colour then sweeps the page clear. */
export default function Lipstick({ open, shopName, logoUrl, greeting }: IntroSceneProps) {
  const sheet = (color: string, delay: number) => (
    <Box aria-hidden sx={{
      position: 'absolute', top: 0, bottom: 0, left: '-30%', right: '-30%', bgcolor: color,
      transform: open ? 'translateX(125%) skewX(-14deg)' : 'skewX(-14deg)',
      transition: `transform ${REVEAL_MS - LAG_MS}ms ${EASE_IN_OUT} ${delay}ms`,
    }} />
  );
  return (
    <>
      {sheet(RED, LAG_MS)}
      {sheet('#fdf1ee', 0)}
      <Stage open={open}>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
          <Logo src={logoUrl} size={132} delay={160} />
          <Box component="svg" aria-hidden viewBox="0 0 120 250" sx={{ height: 210 }}>
            <defs>
              <linearGradient id="introLipGold" x1="0" x2="1"><stop offset="0" stopColor="#b98443" /><stop offset=".35" stopColor="#f6dfb4" /><stop offset="1" stopColor="#a9722f" /></linearGradient>
              <linearGradient id="introLipCase" x1="0" x2="1"><stop offset="0" stopColor="#15151a" /><stop offset=".3" stopColor="#51515c" /><stop offset="1" stopColor="#101014" /></linearGradient>
              <linearGradient id="introLipRed" x1="0" x2="1"><stop offset="0" stopColor="#a32131" /><stop offset=".35" stopColor="#e4596a" /><stop offset="1" stopColor="#9d1e2e" /></linearGradient>
              <clipPath id="introLipClip"><rect width="120" height="132" /></clipPath>
            </defs>
            <g clipPath="url(#introLipClip)">
              <Box component="g" sx={{ animation: `${turnUp} 760ms ${EASE_OUT} 80ms both` }}>
                <path d="M38 140V52C38 30 62 14 82 10V140Z" fill="url(#introLipRed)" />
                <path d="M38 52C38 30 62 14 82 10C84 30 66 50 38 52Z" fill="#f08791" />
              </Box>
            </g>
            <rect x="32" y="120" width="56" height="46" rx="3" fill="url(#introLipGold)" />
            <rect x="24" y="162" width="72" height="84" rx="6" fill="url(#introLipCase)" />
            <rect x="24" y="172" width="72" height="4" fill="url(#introLipGold)" />
          </Box>
        </Box>
        <Brand name={shopName} color="#3a1418" delay={260} />
        <Box component="svg" aria-hidden viewBox="0 0 260 26" sx={{ width: 240, mt: 0.5 }}>
          <Box component="path" d="M8 16C60 6 120 8 150 12C190 17 220 14 252 8" pathLength={1} fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round"
            sx={{ strokeDasharray: '1 2', animation: `${drawLine} 480ms ${EASE_IN_OUT} 520ms both` }} />
        </Box>
        <Box sx={{ mt: 1, maxWidth: 400, color: '#7d4b4f', fontSize: { xs: 14, sm: 15.5 }, lineHeight: 1.6 }}>{greeting}</Box>
      </Stage>
    </>
  );
}
