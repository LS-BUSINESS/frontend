'use client';

import type { ComponentType } from 'react';
import Box from '@mui/material/Box';
import { useTranslations } from 'next-intl';
import type { IntroSceneProps } from './types';

/** The real scene at quarter size, so the picture always matches what customers see. Fills a positioned parent. */
export default function IntroThumb({ Scene, shopName, logoUrl, open = false }: { Scene: ComponentType<IntroSceneProps>; shopName: string; logoUrl: string; open?: boolean }) {
  const t = useTranslations('intro');
  return (
    <Box aria-hidden sx={{
      position: 'absolute', top: 0, left: 0, width: '400%', height: '400%', transform: 'scale(0.25)', transformOrigin: '0 0', overflow: 'hidden',
      pointerEvents: 'none', textAlign: 'left',
      // play once, then rest: no endless motion in the settings page
      '& *': { animationIterationCount: '1 !important' },
    }}>
      <Scene open={open} shopName={shopName} logoUrl={logoUrl} greeting={t('greeting')} />
    </Box>
  );
}
