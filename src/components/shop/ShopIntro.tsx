'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import LogoMark from './LogoMark';
import { RealisticBlossom3D, RealisticRose3D, RosePetal3D } from './IntroFloral3D';
import { SHOP } from '@/theme/shop';

const LOGO_BRONZE = '#84634a';
const LOGO_BRONZE_LIGHT = '#b69374';
const LOGO_BRONZE_DARK = '#644834';

const HOLD_MS = 1350;
const REVEAL_MS = 650;

interface OrbitBubble {
  angleDeg: number;
  radiusPx: number;
  size: number;
  delay: string;
  tone: 'peach' | 'pearl' | 'coral';
}

interface FloatingBubble {
  left: string;
  bottom: string;
  size: number;
  dx: string;
  duration: string;
  delay: string;
  opacity: number;
}

const ORBIT_BUBBLES: OrbitBubble[] = [
  { angleDeg: -90, radiusPx: 74, size: 15, delay: '0s', tone: 'coral' },
  { angleDeg: -42, radiusPx: 82, size: 10, delay: '0.12s', tone: 'pearl' },
  { angleDeg: 0, radiusPx: 78, size: 18, delay: '0.06s', tone: 'peach' },
  { angleDeg: 42, radiusPx: 84, size: 11, delay: '0.2s', tone: 'coral' },
  { angleDeg: 90, radiusPx: 74, size: 13, delay: '0.1s', tone: 'pearl' },
  { angleDeg: 138, radiusPx: 84, size: 11, delay: '0.22s', tone: 'peach' },
  { angleDeg: 180, radiusPx: 78, size: 18, delay: '0.08s', tone: 'peach' },
  { angleDeg: -138, radiusPx: 82, size: 10, delay: '0.16s', tone: 'pearl' },
];

const FLOATING_BUBBLES: FloatingBubble[] = [
  { left: '16%', bottom: '18%', size: 22, dx: '-12px', duration: '2.2s', delay: '0s', opacity: 0.55 },
  { left: '26%', bottom: '12%', size: 14, dx: '14px', duration: '1.9s', delay: '0.15s', opacity: 0.5 },
  { left: '34%', bottom: '24%', size: 28, dx: '-8px', duration: '2.4s', delay: '0.05s', opacity: 0.45 },
  { left: '43%', bottom: '14%', size: 16, dx: '10px', duration: '2.0s', delay: '0.2s', opacity: 0.55 },
  { left: '57%', bottom: '15%', size: 18, dx: '-10px', duration: '2.1s', delay: '0.1s', opacity: 0.55 },
  { left: '66%', bottom: '23%', size: 26, dx: '12px', duration: '2.3s', delay: '0.05s', opacity: 0.45 },
  { left: '75%', bottom: '12%', size: 15, dx: '-14px', duration: '1.95s', delay: '0.18s', opacity: 0.5 },
  { left: '84%', bottom: '20%', size: 22, dx: '10px', duration: '2.25s', delay: '0.08s', opacity: 0.55 },
];

interface DriftingPetal {
  left: string;
  top: string;
  size: number;
  coral: boolean;
  dx: string;
  dxEnd: string;
  duration: string;
  delay: string;
}

const DRIFTING_PETALS: DriftingPetal[] = [
  { left: '18%', top: '12%', size: 26, coral: true, dx: '24px', dxEnd: '-10px', duration: '2.3s', delay: '0s' },
  { left: '31%', top: '8%', size: 20, coral: false, dx: '-18px', dxEnd: '14px', duration: '2.1s', delay: '0.2s' },
  { left: '46%', top: '6%', size: 22, coral: true, dx: '20px', dxEnd: '-12px', duration: '2.4s', delay: '0.1s' },
  { left: '56%', top: '10%', size: 19, coral: false, dx: '-22px', dxEnd: '12px', duration: '2.0s', delay: '0.25s' },
  { left: '71%', top: '7%', size: 25, coral: true, dx: '-16px', dxEnd: '18px', duration: '2.25s', delay: '0.05s' },
  { left: '83%', top: '14%', size: 21, coral: false, dx: '14px', dxEnd: '-20px', duration: '2.15s', delay: '0.18s' },
];

const BUBBLE_GRADIENTS: Record<OrbitBubble['tone'], string> = {
  coral: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.96) 0%, rgba(182,147,116,0.82) 55%, rgba(132,99,74,0.58) 100%)',
  peach: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.96) 0%, rgba(235,213,193,0.88) 58%, rgba(182,147,116,0.52) 100%)',
  pearl: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.98) 0%, rgba(249,243,238,0.90) 65%, rgba(221,203,187,0.58) 100%)',
};

/**
 * 2-second storefront grand-opening intro aligned around the shop logo with rising skincare bubbles
 * and a split-curtain radial bloom reveal.
 */
export default function ShopIntro() {
  const t = useTranslations('intro');
  const [phase, setPhase] = useState<'hold' | 'opening' | 'done'>('hold');
  const timersRef = useRef<{ hold?: number; reveal?: number }>({});

  const triggerOpen = useCallback(() => {
    setPhase((prev) => (prev === 'hold' ? 'opening' : prev));
    if (timersRef.current.hold) {
      window.clearTimeout(timersRef.current.hold);
    }
    if (timersRef.current.reveal) {
      window.clearTimeout(timersRef.current.reveal);
    }
    timersRef.current.reveal = window.setTimeout(() => {
      setPhase('done');
    }, REVEAL_MS);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timers = timersRef.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const quickTimer = window.setTimeout(() => setPhase('done'), 120);
      return () => window.clearTimeout(quickTimer);
    }

    timers.hold = window.setTimeout(() => {
      setPhase('opening');
      timers.reveal = window.setTimeout(() => {
        setPhase('done');
      }, REVEAL_MS);
    }, HOLD_MS);

    return () => {
      if (timers.hold) window.clearTimeout(timers.hold);
      if (timers.reveal) window.clearTimeout(timers.reveal);
    };
  }, []);

  if (phase === 'done') {
    return null;
  }

  const isOpening = phase === 'opening';

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="LS BEAUTY SHOP"
      onClick={triggerOpen}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 1500,
        overflow: 'hidden',
        cursor: isOpening ? 'default' : 'pointer',
        pointerEvents: isOpening ? 'none' : 'auto',
        userSelect: 'none',
        // CSS fail-safe ensures the overlay always clears by 2.4s even if hydration stalls
        animation: `introSafetyExit ${HOLD_MS + REVEAL_MS + 400}ms ease-out forwards`,
      }}
    >
      {/* Left grand-opening curtain panel with 3D corner botanical bouquet */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: '50.2%',
          background: 'linear-gradient(155deg, #fdfaf7 0%, #f7ede4 55%, #eddcc9 100%)',
          borderRight: isOpening ? '1px solid rgba(132, 99, 74, 0.22)' : 'none',
          boxShadow: isOpening ? '18px 0 50px rgba(100, 72, 52, 0.14)' : 'none',
          transform: isOpening ? 'translate3d(-104%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${REVEAL_MS}ms cubic-bezier(0.77, 0, 0.175, 1)`,
          willChange: 'transform',
        }}
      >
        {/* Top-left 3D rose + blossom cluster gliding left with the curtain */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 14, sm: 28, md: 40 },
            left: { xs: 10, sm: 28, md: 52 },
            animation: 'introFlowerBloom3d 850ms cubic-bezier(0.22, 1, 0.36, 1) both',
            transformStyle: 'preserve-3d',
          }}
        >
          <Box sx={{ animation: 'introFlowerSway3d 4.2s ease-in-out infinite', transformStyle: 'preserve-3d' }}>
            <RealisticRose3D size={116} variant="coral" />
          </Box>
          <Box
            sx={{
              position: 'absolute',
              top: 66,
              left: 72,
              display: { xs: 'none', sm: 'block' },
              animation: 'introFlowerSway3d 3.6s ease-in-out 0.3s infinite',
              transformStyle: 'preserve-3d',
            }}
          >
            <RealisticBlossom3D size={74} />
          </Box>
        </Box>

        {/* Bottom-left soft blush 3D rose */}
        <Box
          sx={{
            position: 'absolute',
            bottom: { xs: 14, sm: 32 },
            left: { xs: 14, sm: 44 },
            display: { xs: 'none', sm: 'block' },
            animation: 'introFlowerBloom3d 900ms cubic-bezier(0.22, 1, 0.36, 1) 100ms both',
            transformStyle: 'preserve-3d',
          }}
        >
          <Box sx={{ animation: 'introFlowerSway3d 4.6s ease-in-out 0.4s infinite', transformStyle: 'preserve-3d' }}>
            <RealisticRose3D size={92} variant="blush" />
          </Box>
        </Box>
      </Box>

      {/* Right grand-opening curtain panel with 3D corner botanical bouquet */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: 0,
          width: '50.2%',
          background: 'linear-gradient(205deg, #fdfaf7 0%, #f7ede4 55%, #eddcc9 100%)',
          borderLeft: isOpening ? '1px solid rgba(132, 99, 74, 0.22)' : 'none',
          boxShadow: isOpening ? '-18px 0 50px rgba(100, 72, 52, 0.14)' : 'none',
          transform: isOpening ? 'translate3d(104%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: `transform ${REVEAL_MS}ms cubic-bezier(0.77, 0, 0.175, 1)`,
          willChange: 'transform',
        }}
      >
        {/* Top-right 3D blossom & blush rose */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 18, sm: 34 },
            right: { xs: 14, sm: 42 },
            display: { xs: 'none', sm: 'block' },
            animation: 'introFlowerBloom3d 900ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both',
            transformStyle: 'preserve-3d',
          }}
        >
          <Box sx={{ animation: 'introFlowerSway3d 4.4s ease-in-out 0.2s infinite', transformStyle: 'preserve-3d' }}>
            <RealisticRose3D size={94} variant="blush" />
          </Box>
        </Box>

        {/* Bottom-right 3D rose + blossom bouquet gliding right with the curtain */}
        <Box
          sx={{
            position: 'absolute',
            bottom: { xs: 14, sm: 28, md: 42 },
            right: { xs: 10, sm: 30, md: 54 },
            animation: 'introFlowerBloom3d 850ms cubic-bezier(0.22, 1, 0.36, 1) 40ms both',
            transformStyle: 'preserve-3d',
          }}
        >
          <Box sx={{ animation: 'introFlowerSway3d 4.0s ease-in-out 0.15s infinite', transformStyle: 'preserve-3d' }}>
            <RealisticRose3D size={118} variant="coral" />
          </Box>
          <Box
            sx={{
              position: 'absolute',
              bottom: 66,
              right: 76,
              display: { xs: 'none', sm: 'block' },
              animation: 'introFlowerSway3d 3.8s ease-in-out 0.5s infinite',
              transformStyle: 'preserve-3d',
            }}
          >
            <RealisticBlossom3D size={76} />
          </Box>
        </Box>
      </Box>

      {/* Radial grand-opening bloom behind the logo */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            width: { xs: 280, sm: 380 },
            height: { xs: 280, sm: 380 },
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(132,99,74,0.20) 0%, rgba(182,147,116,0.14) 42%, rgba(253,250,247,0) 72%)',
            transform: isOpening ? 'scale(2.8)' : 'scale(1)',
            opacity: isOpening ? 0 : 1,
            transition: `transform ${REVEAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(REVEAL_MS * 0.8)}ms ease-out`,
          }}
        />
      </Box>

      {/* Ambient floating serum/pearl bubbles & 3D drifting rose petals */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: isOpening ? 0 : 1,
          transition: 'opacity 320ms ease-out',
        }}
      >
        {FLOATING_BUBBLES.map((b, idx) => (
          <Box
            key={`bubble-${idx}`}
            sx={{
              position: 'absolute',
              left: b.left,
              bottom: b.bottom,
              width: b.size,
              height: b.size,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.96) 0%, rgba(237,220,201,0.58) 55%, rgba(132,99,74,0.24) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.85)',
              boxShadow: '0 6px 18px rgba(132, 99, 74, 0.14)',
              opacity: b.opacity,
              '--bubble-dx': b.dx,
              animation: `introBubbleFloat ${b.duration} ease-out ${b.delay} infinite`,
            }}
          />
        ))}
        {DRIFTING_PETALS.map((p, idx) => (
          <Box
            key={`petal-${idx}`}
            sx={{
              position: 'absolute',
              left: p.left,
              top: p.top,
              '--petal-dx': p.dx,
              '--petal-dx-end': p.dxEnd,
              animation: `introPetalDrift3d ${p.duration} ease-in-out ${p.delay} infinite`,
              transformStyle: 'preserve-3d',
            }}
          >
            <RosePetal3D size={p.size} coral={p.coral} />
          </Box>
        ))}
      </Box>

      {/* Center focal stage: logo + aligned orbital bubbles + opening greeting */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 3,
          textAlign: 'center',
          transform: isOpening ? 'scale(1.06)' : 'scale(1)',
          opacity: isOpening ? 0 : 1,
          transition: `transform ${Math.round(REVEAL_MS * 0.75)}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(REVEAL_MS * 0.55)}ms ease-out`,
        }}
      >
        {/* Logo + concentric aligned bubble halo */}
        <Box
          sx={{
            position: 'relative',
            width: 196,
            height: 196,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {/* Expanding pulse rings aligned with the center of LogoMark */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 112,
              height: 112,
              borderRadius: '50%',
              border: '1.5px solid rgba(132, 99, 74, 0.34)',
              animation: 'introRingExpand 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.05s infinite',
            }}
          />
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 112,
              height: 112,
              borderRadius: '50%',
              border: '1px solid rgba(182, 147, 116, 0.28)',
              animation: 'introRingExpand 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.55s infinite',
            }}
          />

          {/* Orbital bubble cluster symmetrically aligned around the shop logo */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 184,
              height: 184,
              borderRadius: '50%',
              border: '1px dashed rgba(132, 99, 74, 0.20)',
              animation: 'introBubbleOrbit 2.2s ease-in-out infinite',
            }}
          >
            {ORBIT_BUBBLES.map((bubble, idx) => {
              const rad = (bubble.angleDeg * Math.PI) / 180;
              const cx = 92 + Math.cos(rad) * bubble.radiusPx;
              const cy = 92 + Math.sin(rad) * bubble.radiusPx;
              return (
                <Box
                  key={idx}
                  sx={{
                    position: 'absolute',
                    left: cx - bubble.size / 2,
                    top: cy - bubble.size / 2,
                    width: bubble.size,
                    height: bubble.size,
                    borderRadius: '50%',
                    background: BUBBLE_GRADIENTS[bubble.tone],
                    border: '1px solid rgba(255,255,255,0.9)',
                    boxShadow: '0 4px 12px rgba(132, 99, 74, 0.18)',
                    animation: `fantasyFloat 1.8s ease-in-out ${bubble.delay} infinite`,
                  }}
                />
              );
            })}
          </Box>

          {/* Shop LogoMark centered cleanly inside a soft glass frame */}
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              p: 1.1,
              borderRadius: '26px',
              background: 'rgba(255, 255, 255, 0.94)',
              border: '1.5px solid rgba(132, 99, 74, 0.28)',
              boxShadow: '0 16px 40px rgba(132, 99, 74, 0.20), 0 4px 14px rgba(100, 72, 52, 0.10)',
              overflow: 'hidden',
              animation: 'introLogoEnter 620ms cubic-bezier(0.22, 1, 0.36, 1) both',
            }}
          >
            <LogoMark size={86} />
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.75) 50%, transparent 75%)',
                animation: 'fantasyShimmer 1.5s ease-in-out 0.2s 1',
                pointerEvents: 'none',
              }}
            />
          </Box>

          {/* Symmetrical 3D flanking blossoms & mini roses aligned with the logo ring */}
          <Box
            sx={{
              position: 'absolute',
              left: { xs: -34, sm: -76 },
              top: '50%',
              transform: 'translateY(-52%)',
              zIndex: 1,
              animation: 'introFlowerBloom3d 780ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both',
              transformStyle: 'preserve-3d',
            }}
          >
            <Box sx={{ animation: 'introFlowerSway3d 3.8s ease-in-out 0.1s infinite', transformStyle: 'preserve-3d' }}>
              <RealisticRose3D size={64} variant="blush" />
            </Box>
          </Box>
          <Box
            sx={{
              position: 'absolute',
              right: { xs: -34, sm: -76 },
              top: '50%',
              transform: 'translateY(-48%)',
              zIndex: 1,
              animation: 'introFlowerBloom3d 780ms cubic-bezier(0.22, 1, 0.36, 1) 180ms both',
              transformStyle: 'preserve-3d',
            }}
          >
            <Box sx={{ animation: 'introFlowerSway3d 3.9s ease-in-out 0.35s infinite', transformStyle: 'preserve-3d' }}>
              <RealisticBlossom3D size={62} />
            </Box>
          </Box>
        </Box>

        {/* Grand-opening greeting & shop identity aligned under the logo */}
        <Stack
          spacing={1.1}
          alignItems="center"
          sx={{
            mt: 1.5,
            maxWidth: 460,
            animation: 'introGreetingIn 560ms cubic-bezier(0.22, 1, 0.36, 1) 140ms both',
          }}
        >
          <Typography
            component="p"
            fontWeight={800}
            fontSize={{ xs: 24, sm: 30 }}
            letterSpacing="0.12em"
            lineHeight={1.2}
            sx={{
              color: LOGO_BRONZE,
              background: `linear-gradient(135deg, ${LOGO_BRONZE_DARK} 0%, ${LOGO_BRONZE} 50%, ${LOGO_BRONZE_LIGHT} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            LS BEAUTY SHOP
          </Typography>

          <Typography
            fontSize={{ xs: 14, sm: 15.5 }}
            color="#6f5a4a"
            lineHeight={1.55}
            sx={{ maxWidth: 400 }}
          >
            {t('greeting')}
          </Typography>

          {/* Smooth reveal progress bar */}
          <Box
            aria-hidden
            sx={{
              mt: 0.75,
              width: 140,
              height: 3,
              borderRadius: SHOP.radius.pill,
              bgcolor: 'rgba(132, 99, 74, 0.18)',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                transformOrigin: 'left center',
                borderRadius: SHOP.radius.pill,
                background: `linear-gradient(90deg, ${LOGO_BRONZE_LIGHT} 0%, ${LOGO_BRONZE} 100%)`,
                animation: `introProgressFill ${HOLD_MS}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
              }}
            />
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
