'use client';

import Box from '@mui/material/Box';

/**
 * Large metallic gold 3D "2027" artwork with fireworks behind it.
 * Used exclusively inside the Hero section of the Happy New Year 2027 page.
 */
export default function HeroArtwork2027() {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: { xs: 360, sm: 480, md: 560 },
        mx: 'auto',
        aspectRatio: '16 / 11',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <svg
        viewBox="0 0 600 420"
        fill="none"
        role="img"
        aria-label="Metallic gold 3D 2027 with fireworks"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          {/* Ambient radial glow behind 2027 */}
          <radialGradient id="nyHeroGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5C451" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0B1033" stopOpacity="0" />
          </radialGradient>

          {/* Metallic gold front face gradient */}
          <linearGradient id="nyGoldFace" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="28%" stopColor="#F5C451" />
            <stop offset="56%" stopColor="#D99B26" />
            <stop offset="82%" stopColor="#FCE08B" />
            <stop offset="100%" stopColor="#A86E10" />
          </linearGradient>

          {/* 3D extrusion bevel shadow gradient */}
          <linearGradient id="nyGoldExtrude" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A620C" />
            <stop offset="50%" stopColor="#6B4106" />
            <stop offset="100%" stopColor="#3B2103" />
          </linearGradient>

          {/* Specular gold rim stroke */}
          <linearGradient id="nyGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF2" />
            <stop offset="50%" stopColor="#F5C451" />
            <stop offset="100%" stopColor="#FFF1B8" />
          </linearGradient>

          <filter id="nySoftShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#05071B" floodOpacity="0.72" />
          </filter>
        </defs>

        {/* Soft radial aura */}
        <circle cx="300" cy="210" r="205" fill="url(#nyHeroGlow)" />

        {/* Firework burst 1 (top-left behind 2027) */}
        <g transform="translate(128, 96)" opacity="0.9">
          <circle cx="0" cy="0" r="5" fill="#FFF8E7" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="12" y1="0" x2="58" y2="0" stroke="#F5C451" strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
              <circle cx="65" cy="0" r="2.6" fill="#FFF8E7" />
            </g>
          ))}
          {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="18" y1="0" x2="38" y2="0" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
            </g>
          ))}
        </g>

        {/* Firework burst 2 (top-right behind 2027) */}
        <g transform="translate(476, 108)" opacity="0.95">
          <circle cx="0" cy="0" r="6" fill="#FFF8E7" />
          {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="14" y1="0" x2="68" y2="0" stroke="#F5C451" strokeWidth="2.2" strokeLinecap="round" opacity="0.86" />
              <circle cx="76" cy="0" r="2.4" fill="#FFF8E7" />
            </g>
          ))}
        </g>

        {/* Firework burst 3 (lower-right subtle) */}
        <g transform="translate(458, 326)" opacity="0.68">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="10" y1="0" x2="40" y2="0" stroke="#F5C451" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="46" cy="0" r="1.8" fill="#FFF8E7" />
            </g>
          ))}
        </g>

        {/* Firework burst 4 (lower-left subtle) */}
        <g transform="translate(132, 318)" opacity="0.6">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line x1="8" y1="0" x2="32" y2="0" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="38" cy="0" r="1.7" fill="#F5C451" />
            </g>
          ))}
        </g>

        {/* Metallic gold 3D "2027" extruded layers */}
        <g filter="url(#nySoftShadow)">
          {[12, 10, 8, 6, 4, 2].map((offset) => (
            <text
              key={offset}
              x={300 + offset * 0.75}
              y={266 + offset}
              textAnchor="middle"
              fill="url(#nyGoldExtrude)"
              fontFamily="var(--font-ny-serif), Georgia, serif"
              fontWeight="800"
              fontSize="168"
              letterSpacing="6"
            >
              2027
            </text>
          ))}

          {/* Main metallic gold face */}
          <text
            x="300"
            y="266"
            textAnchor="middle"
            fill="url(#nyGoldFace)"
            stroke="url(#nyGoldRim)"
            strokeWidth="2.4"
            fontFamily="var(--font-ny-serif), Georgia, serif"
            fontWeight="800"
            fontSize="168"
            letterSpacing="6"
          >
            2027
          </text>
        </g>

        {/* Crisp specular star glints on the metallic digits */}
        <g fill="#FFFDF5">
          <path d="M148 154l3 10 10 3-10 3-3 10-3-10-10-3 10-3 3-10z" />
          <path d="M356 146l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5 2.5-8z" />
          <path d="M466 156l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9z" />
        </g>
      </svg>
    </Box>
  );
}

/** Gold confetti & subtle background fireworks confined strictly to the Hero section. */
export function HeroConfettiLayer() {
  const pieces = [
    { left: '6%', top: '14%', w: 8, h: 16, rot: 22, opacity: 0.75 },
    { left: '14%', top: '76%', w: 6, h: 12, rot: -35, opacity: 0.55 },
    { left: '24%', top: '18%', w: 7, h: 7, rot: 45, opacity: 0.7 },
    { left: '36%', top: '82%', w: 10, h: 5, rot: 14, opacity: 0.55 },
    { left: '46%', top: '12%', w: 6, h: 14, rot: -18, opacity: 0.65 },
    { left: '54%', top: '86%', w: 8, h: 8, rot: 30, opacity: 0.5 },
    { left: '64%', top: '14%', w: 9, h: 5, rot: -26, opacity: 0.7 },
    { left: '78%', top: '18%', w: 7, h: 14, rot: 28, opacity: 0.65 },
    { left: '88%', top: '74%', w: 9, h: 9, rot: 45, opacity: 0.6 },
    { left: '93%', top: '24%', w: 6, h: 13, rot: -40, opacity: 0.75 },
    { left: '42%', top: '28%', w: 5, h: 5, rot: 15, opacity: 0.45 },
    { left: '72%', top: '82%', w: 8, h: 5, rot: -12, opacity: 0.55 },
  ];

  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {pieces.map((p, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.w,
            height: p.h,
            borderRadius: '2px',
            bgcolor: i % 3 === 0 ? '#FFF8E7' : '#F5C451',
            opacity: p.opacity,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </Box>
  );
}
