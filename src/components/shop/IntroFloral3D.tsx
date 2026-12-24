'use client';

import { useId } from 'react';
import Box from '@mui/material/Box';

interface FlowerProps {
  size?: number;
  variant?: 'coral' | 'blush';
}

/**
 * Multi-layered realistic 3D velvet rose rendered with depth-stacked SVG petals
 * in a CSS 3D preserve-3d stage.
 */
export function RealisticRose3D({ size = 112, variant = 'coral' }: FlowerProps) {
  const uid = useId().replace(/:/g, '');
  const isCoral = variant === 'coral';

  const outerGrad = isCoral
    ? ['#fff1ea', '#ff9d7e', '#e94f37', '#9c1c1c']
    : ['#fff7f4', '#ffc5cf', '#eb7391', '#a62c52'];
  const midGrad = isCoral
    ? ['#ffe2d6', '#ff7b57', '#d83828', '#7a1216']
    : ['#ffedf1', '#ffa3b6', '#da5277', '#841c3d'];
  const innerGrad = isCoral
    ? ['#ffd0bd', '#f45d43', '#b82420', '#580a0f']
    : ['#ffdbe3', '#f47b99', '#bf335a', '#63112b'];

  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        position: 'relative',
        transformStyle: 'preserve-3d',
        perspective: '900px',
        filter: 'drop-shadow(0 16px 24px rgba(130, 28, 28, 0.22))',
      }}
    >
      {/* Back leaves layer recessed in 3D Z-space */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          transform: 'translateZ(-14px) rotateX(8deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
          <defs>
            <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ea86d" />
              <stop offset="52%" stopColor="#356f45" />
              <stop offset="100%" stopColor="#1b4328" />
            </linearGradient>
          </defs>
          <path
            d="M42 130 C16 112, 16 78, 52 72 C68 92, 68 118, 42 130 Z"
            fill={`url(#${uid}-leaf)`}
          />
          <path d="M51 77 C48 96, 46 112, 42 126" stroke="#8fd08a" strokeWidth="1.4" opacity="0.55" />
          <path
            d="M158 128 C186 112, 184 74, 146 72 C132 94, 134 118, 158 128 Z"
            fill={`url(#${uid}-leaf)`}
          />
          <path d="M148 77 C150 96, 153 111, 157 124" stroke="#8fd08a" strokeWidth="1.4" opacity="0.55" />
          <path
            d="M104 166 C94 190, 122 194, 132 168 C126 156, 112 156, 104 166 Z"
            fill={`url(#${uid}-leaf)`}
          />
        </svg>
      </Box>

      {/* Outer cupped velvet petals */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          transform: 'translateZ(0px)',
          transformStyle: 'preserve-3d',
        }}
      >
        <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
          <defs>
            <radialGradient id={`${uid}-outer`} cx="45%" cy="22%" r="78%">
              <stop offset="0%" stopColor={outerGrad[0]} />
              <stop offset="28%" stopColor={outerGrad[1]} />
              <stop offset="70%" stopColor={outerGrad[2]} />
              <stop offset="100%" stopColor={outerGrad[3]} />
            </radialGradient>
            <radialGradient id={`${uid}-mid`} cx="42%" cy="26%" r="74%">
              <stop offset="0%" stopColor={midGrad[0]} />
              <stop offset="30%" stopColor={midGrad[1]} />
              <stop offset="74%" stopColor={midGrad[2]} />
              <stop offset="100%" stopColor={midGrad[3]} />
            </radialGradient>
          </defs>

          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 100 100)`}>
              <path
                d="M100 22 C132 20, 156 46, 148 78 C141 102, 120 112, 100 112 C80 112, 59 102, 52 78 C44 46, 68 20, 100 22 Z"
                fill={`url(#${uid}-outer)`}
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="0.9"
              />
              <path
                d="M72 34 C90 25, 110 25, 128 34"
                stroke="rgba(255,255,255,0.48)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          ))}

          {[36, 108, 180, 252, 324].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 100 100)`}>
              <path
                d="M100 40 C124 38, 140 58, 134 83 C128 102, 114 110, 100 110 C86 110, 72 102, 66 83 C60 58, 76 38, 100 40 Z"
                fill={`url(#${uid}-mid)`}
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="0.8"
              />
            </g>
          ))}
        </svg>
      </Box>

      {/* Inner raised 3D swirl heart & dew drop highlight */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          transform: 'translateZ(20px) rotateX(-6deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
          <defs>
            <radialGradient id={`${uid}-inner`} cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor={innerGrad[0]} />
              <stop offset="32%" stopColor={innerGrad[1]} />
              <stop offset="72%" stopColor={innerGrad[2]} />
              <stop offset="100%" stopColor={innerGrad[3]} />
            </radialGradient>
            <radialGradient id={`${uid}-dew`} cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.96)" />
              <stop offset="60%" stopColor="rgba(255,255,255,0.45)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
            </radialGradient>
          </defs>

          {[18, 108, 198, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 100 100)`}>
              <path
                d="M100 58 C117 57, 127 72, 122 90 C118 103, 108 108, 100 108 C92 108, 82 103, 78 90 C73 72, 83 57, 100 58 Z"
                fill={`url(#${uid}-inner)`}
                stroke="rgba(255,245,240,0.38)"
                strokeWidth="0.9"
              />
            </g>
          ))}

          {/* Tightly coiled rose bud core */}
          <circle cx="100" cy="100" r="19" fill={innerGrad[3]} />
          <path
            d="M88 96 C92 84, 110 84, 113 97 C115 108, 102 114, 94 109 C87 104, 91 93, 101 94 C107 94, 108 102, 101 104"
            stroke={innerGrad[0]}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />

          {/* Glistening serum dew drops */}
          <circle cx="72" cy="64" r="3.4" fill={`url(#${uid}-dew)`} />
          <circle cx="128" cy="79" r="2.5" fill={`url(#${uid}-dew)`} />
        </svg>
      </Box>
    </Box>
  );
}

/**
 * Multi-layered 3D botanical camellia / skincare blossom with golden stamens and veins.
 */
export function RealisticBlossom3D({ size = 84 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        position: 'relative',
        transformStyle: 'preserve-3d',
        perspective: '850px',
        filter: 'drop-shadow(0 14px 20px rgba(214, 92, 54, 0.2))',
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, transform: 'translateZ(-10px)' }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
          <defs>
            <linearGradient id={`${uid}-bleaf`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#77b377" />
              <stop offset="100%" stopColor="#275c37" />
            </linearGradient>
            <radialGradient id={`${uid}-bpetal`} cx="50%" cy="20%" r="82%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#ffe5da" />
              <stop offset="76%" stopColor="#ff9e7d" />
              <stop offset="100%" stopColor="#eb5a3c" />
            </radialGradient>
            <radialGradient id={`${uid}-bpetal2`} cx="50%" cy="25%" r="76%">
              <stop offset="0%" stopColor="#fff8f4" />
              <stop offset="45%" stopColor="#ffd3c2" />
              <stop offset="100%" stopColor="#f27252" />
            </radialGradient>
          </defs>

          <path
            d="M34 118 C12 94, 24 64, 58 72 C64 94, 56 112, 34 118 Z"
            fill={`url(#${uid}-bleaf)`}
          />
          <path
            d="M164 118 C186 94, 174 64, 140 72 C134 94, 142 112, 164 118 Z"
            fill={`url(#${uid}-bleaf)`}
          />

          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 100 100)`}>
              <path
                d="M100 24 C122 24, 136 52, 126 84 C119 102, 108 108, 100 108 C92 108, 81 102, 74 84 C64 52, 78 24, 100 24 Z"
                fill={`url(#${uid}-bpetal)`}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1"
              />
              <path d="M100 34 C99 58, 100 78, 100 96" stroke="rgba(235,90,60,0.22)" strokeWidth="1" />
            </g>
          ))}

          {[36, 108, 180, 252, 324].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 100 100)`}>
              <path
                d="M100 46 C116 46, 124 66, 117 88 C112 99, 105 104, 100 104 C95 104, 88 99, 83 88 C76 66, 84 46, 100 46 Z"
                fill={`url(#${uid}-bpetal2)`}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="0.9"
              />
            </g>
          ))}
        </svg>
      </Box>

      {/* Raised golden stamen crown */}
      <Box sx={{ position: 'absolute', inset: 0, transform: 'translateZ(18px)' }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
          <circle cx="100" cy="100" r="14" fill="#d97706" opacity="0.22" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x2 = 100 + Math.cos(rad) * 18;
            const y2 = 100 + Math.sin(rad) * 18;
            return (
              <g key={deg}>
                <line x1="100" y1="100" x2={x2} y2={y2} stroke="#fcd34d" strokeWidth="1.4" />
                <circle cx={x2} cy={y2} r="2.5" fill="#fbbf24" />
              </g>
            );
          })}
          <circle cx="100" cy="100" r="8" fill="#f59e0b" />
          <circle cx="97" cy="97" r="3" fill="#fef3c7" />
        </svg>
      </Box>
    </Box>
  );
}

/**
 * Single curved velvet rose petal for 3D falling/tumbling animations.
 */
export function RosePetal3D({ size = 24, coral = true }: { size?: number; coral?: boolean }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      style={{ display: 'block', filter: 'drop-shadow(0 6px 10px rgba(156, 28, 28, 0.18))' }}
    >
      <defs>
        <radialGradient id={`${uid}-sp`} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor={coral ? '#ffd9cc' : '#fff0f3'} />
          <stop offset="45%" stopColor={coral ? '#ff7d5e' : '#ff9ebb'} />
          <stop offset="100%" stopColor={coral ? '#c92a2a' : '#d6456c'} />
        </radialGradient>
      </defs>
      <path
        d="M21 4 C32 6, 36 19, 28 31 C22 38, 12 36, 8 27 C4 16, 11 4, 21 4 Z"
        fill={`url(#${uid}-sp)`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="0.8"
      />
    </svg>
  );
}
