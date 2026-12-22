'use client';

import Box from '@mui/material/Box';

/** Left (snowman + Santa & reindeer) and right (Frozen Queen) header silhouettes for the Christmas template. */
export default function ChristmasHeaderDecor() {
  return (
    <>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'flex' },
          position: 'absolute',
          left: 22,
          bottom: 4,
          alignItems: 'flex-end',
          gap: 1.5,
          pointerEvents: 'none',
          opacity: 0.9,
        }}
      >
        {/* Snowman silhouette */}
        <svg width="36" height="52" viewBox="0 0 36 52" fill="none" style={{ animation: 'ornamentSway 5s ease-in-out infinite', transformOrigin: 'bottom center' }}>
          <circle cx="18" cy="40" r="10.5" fill="#191a1f" />
          <circle cx="18" cy="25" r="7.5" fill="#191a1f" />
          <circle cx="18" cy="14" r="5.2" fill="#191a1f" />
          <rect x="11" y="8" width="14" height="2.2" rx="1" fill="#191a1f" />
          <rect x="13.5" y="2" width="9" height="6.5" rx="1" fill="#191a1f" />
          <path d="M22.5 14l4.5 1-4.5 1.2z" fill="#ff6d33" />
          <path d="M13 18.8c3 1.4 7 1.4 10 0" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M21 19.5l2.5 6" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10.5 25L3.5 20M25.5 25l7-5" stroke="#191a1f" strokeWidth="1.6" strokeLinecap="round" />
        </svg>

        {/* Santa in sleigh + Reindeer black silhouette */}
        <svg width="148" height="54" viewBox="0 0 148 54" fill="none" style={{ animation: 'fantasyFloat 4.2s ease-in-out infinite' }}>
          <path d="M4 46c14 3 34 3 46-2" stroke="#191a1f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M10 43V32c0-2 1.5-3 3.5-3H22l5-6h13c3 0 6 2 7 6l1 14H10z" fill="#191a1f" />
          <circle cx="17" cy="26" r="6.5" fill="#191a1f" />
          <circle cx="31" cy="20" r="4.8" fill="#191a1f" />
          <path d="M26 17c2-6 7-8 12-5l-2 5H26z" fill="#191a1f" />
          <circle cx="39" cy="13.5" r="1.8" fill="#191a1f" />
          <path d="M25 29c1-5 5-7 9-6 3 .5 5 3 5 7" fill="#191a1f" />
          <path d="M46 31L94 28M46 34L118 27" stroke="#191a1f" strokeWidth="1.2" opacity="0.65" />
          <g transform="translate(82,12)">
            <path d="M18 10l2-7m0 7l4-5m-3 4l2 1M15 10l-1-5" stroke="#191a1f" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="10" cy="20" rx="9" ry="5" fill="#191a1f" />
            <path d="M15 18l4-7" stroke="#191a1f" strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="21" cy="12" rx="4.2" ry="2.8" fill="#191a1f" />
            <path d="M5 23l-3 9M9 24l1 8M14 23l4 8M16 22l6 4" stroke="#191a1f" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g transform="translate(112,8)">
            <path d="M18 10l2-7m0 7l4-5m-3 4l2 1M15 10l-1-5" stroke="#191a1f" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="10" cy="20" rx="9" ry="5" fill="#191a1f" />
            <path d="M15 18l4-7" stroke="#191a1f" strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="21" cy="12" rx="4.2" ry="2.8" fill="#191a1f" />
            <circle cx="25.5" cy="12" r="1.8" fill="#ef4444" />
            <path d="M5 23l-3 9M9 24l1 8M14 23l4 8M16 22l6 4" stroke="#191a1f" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      </Box>

      {/* Right header silhouette: Frozen Queen casting ice magic */}
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'flex' },
          position: 'absolute',
          right: 22,
          bottom: 2,
          alignItems: 'flex-end',
          pointerEvents: 'none',
          opacity: 0.92,
        }}
      >
        <svg width="132" height="64" viewBox="0 0 132 64" fill="none">
          <path
            d="M8 26 C26 14, 44 34, 64 22 C74 16, 80 18, 86 22"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 4"
            style={{ animation: 'lightBlink 2.2s ease-in-out infinite' }}
          />
          <g fill="#38bdf8" style={{ animation: 'starTwinkle 2.4s ease-in-out infinite' }}>
            <path d="M18 12l1.6 4.4L24 18l-4.4 1.6L18 24l-1.6-4.4L12 18l4.4-1.6L18 12z" />
            <path d="M44 8l1.2 3.3L48.5 12.5l-3.3 1.2L44 17l-1.2-3.3L39.5 12.5l3.3-1.2L44 8z" />
            <path d="M32 30l1 2.8L35.8 33.8l-2.8 1L32 37.6l-1-2.8L28.2 33.8l2.8-1L32 30z" />
          </g>
          <g transform="translate(76,4)" style={{ animation: 'fantasyFloat 4.5s ease-in-out infinite' }}>
            <path d="M19 6l2-4 2.5 3.5L26 2l2 4z" fill="#38bdf8" />
            <circle cx="23.5" cy="11" r="4.6" fill="#191a1f" />
            <path d="M27.5 11c4 1 7 5 6 11-1 4-2 7 1 11" stroke="#191a1f" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M20 20L8 17" stroke="#191a1f" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="7" cy="17" r="2.6" fill="#38bdf8" opacity="0.85" />
            <path d="M19 18h9l3 14c4 10 11 19 18 26H11c4-9 6-18 8-28v-12z" fill="#191a1f" />
            <path d="M28 19c8 5 16 14 23 36-7-1-13-4-18-8-3-10-4-19-5-28z" fill="#38bdf8" opacity="0.35" />
          </g>
        </svg>
      </Box>
    </>
  );
}
