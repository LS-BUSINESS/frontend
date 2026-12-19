'use client';

import { useEffect, useState } from 'react';
import { mmss } from '@/lib/format';

/**
 * Countdown to an ISO timestamp. serverOffsetMs = serverTime - clientTime, so a wrong
 * phone clock does not change the remaining time.
 */
export function useCountdown(expiresAt: string | null | undefined, serverOffsetMs = 0, active = true) {
  const target = expiresAt ? new Date(expiresAt).getTime() : 0;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active || !target) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active, target]);

  const msLeft = target ? Math.max(0, target - (now + serverOffsetMs)) : 0;
  return { msLeft, label: mmss(msLeft), expired: !!target && msLeft <= 0 };
}
