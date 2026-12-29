'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { useTranslations } from 'next-intl';
import { resolveIntro } from './registry';
import { HOLD_MS, REVEAL_MS } from './types';

/** Plays one intro over the whole screen, once. A click skips it; with reduced motion it clears at once. */
export default function IntroPlayer({ id, shopName, logoUrl, onDone }: {
  id: string;
  shopName: string;
  logoUrl: string;
  onDone?: () => void;
}) {
  const t = useTranslations('intro');
  const [phase, setPhase] = useState<'hold' | 'opening' | 'done'>('hold');
  const { Scene } = resolveIntro(id);

  useEffect(() => {
    if (phase === 'done') {
      onDone?.();
      return undefined;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = phase === 'hold'
      ? window.setTimeout(() => setPhase(reduced ? 'done' : 'opening'), reduced ? 120 : HOLD_MS)
      : window.setTimeout(() => setPhase('done'), REVEAL_MS);
    return () => window.clearTimeout(timer);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!Scene || phase === 'done') return null;
  const open = phase === 'opening';

  return (
    <Box
      role="status"
      aria-label={shopName}
      onClick={() => setPhase((p) => (p === 'hold' ? 'opening' : p))}
      sx={{
        position: 'fixed', inset: 0, zIndex: 1500, overflow: 'hidden', userSelect: 'none',
        cursor: open ? 'default' : 'pointer', pointerEvents: open ? 'none' : 'auto',
        // CSS fail-safe: the overlay always clears, even if hydration stalls
        animation: `introSafetyExit ${HOLD_MS + REVEAL_MS + 400}ms ease-out forwards`,
      }}
    >
      <Scene open={open} shopName={shopName} logoUrl={logoUrl} greeting={t('greeting')} />
    </Box>
  );
}
