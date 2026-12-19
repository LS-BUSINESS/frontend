'use client';

import Box from '@mui/material/Box';

const CLOUDS = [
  { top: 14, width: 170, dur: 38, delay: -8, opacity: 0.92 },
  { top: 44, width: 130, dur: 30, delay: -18, opacity: 0.82 },
  { top: 22, width: 210, dur: 46, delay: -28, opacity: 0.88 },
  { top: 64, width: 145, dur: 34, delay: -4, opacity: 0.78 },
];

const GIFTS = [
  { left: '16%', box: '#ef4444', ribbon: '#fde047', dur: 8.5, delay: 0.5 },
  { left: '34%', box: '#10b981', ribbon: '#fef08a', dur: 9.5, delay: 2.8 },
  { left: '66%', box: '#3b82f6', ribbon: '#fda4af', dur: 8.8, delay: 1.4 },
  { left: '82%', box: '#f97316', ribbon: '#fef08a', dur: 9.2, delay: 4.2 },
  { left: '24%', box: '#ec4899', ribbon: '#ffffff', dur: 10, delay: 5.8 },
  { left: '74%', box: '#8b5cf6', ribbon: '#fde047', dur: 9, delay: 6.6 },
];

const FLAKES = [
  { left: '6%', size: 15, dur: 5.5, delay: 0 },
  { left: '14%', size: 12, dur: 6.8, delay: 1.2 },
  { left: '22%', size: 17, dur: 5.2, delay: 2.5 },
  { left: '31%', size: 13, dur: 6.4, delay: 0.7 },
  { left: '40%', size: 16, dur: 5.8, delay: 3.1 },
  { left: '49%', size: 14, dur: 6.2, delay: 1.8 },
  { left: '58%', size: 18, dur: 5.0, delay: 3.9 },
  { left: '67%', size: 13, dur: 6.5, delay: 0.4 },
  { left: '75%', size: 16, dur: 5.6, delay: 2.2 },
  { left: '84%', size: 14, dur: 6.1, delay: 3.5 },
  { left: '92%', size: 17, dur: 5.3, delay: 1.1 },
  { left: '99%', size: 14, dur: 6.0, delay: 2.9 },
];

function CloudSvg({ width }: { width: number }) {
  return (
    <svg width={width} height={Math.round(width * 0.45)} viewBox="0 0 180 80" fill="none" aria-hidden>
      <path
        d="M36 66h106c15 0 26-10 26-22 0-11-8-20-19-21C145 10 132 2 117 2c-14 0-26 8-31 20-4-3-9-4-15-4-14 0-25 10-26 24-12 2-21 11-21 22 0 1 0 2 12 2z"
        fill="#1e293b"
        stroke="rgba(148, 163, 184, 0.35)"
        strokeWidth="2"
      />
    </svg>
  );
}

function GiftSvg({ box, ribbon }: { box: string; ribbon: string }) {
  return (
    <svg width="28" height="32" viewBox="0 0 28 32" fill="none" aria-hidden>
      {/* Bow */}
      <path d="M14 9c-3-4-8-4-7 0s5 2 7 0zm0 0c3-4 8-4 7 0s-5 2-7 0z" fill={ribbon} stroke="#191a1f" strokeWidth="1" />
      {/* Box */}
      <rect x="4" y="10" width="20" height="18" rx="3" fill={box} stroke="#191a1f" strokeWidth="1.4" />
      <rect x="2.5" y="9" width="23" height="5" rx="2" fill={box} stroke="#191a1f" strokeWidth="1.4" />
      {/* Ribbons */}
      <rect x="12" y="9" width="4" height="19" fill={ribbon} />
      <rect x="4" y="17.5" width="20" height="3.5" fill={ribbon} />
    </svg>
  );
}

function WhiteSnowflake({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <g stroke="#191a1f" strokeWidth="3.8">
        <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
        <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5" />
      </g>
      <g stroke="#ffffff" strokeWidth="1.9">
        <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
        <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5" />
      </g>
      <circle cx="12" cy="12" r="2.2" fill="#ffffff" stroke="#191a1f" strokeWidth="1.1" />
    </svg>
  );
}

/** Festive Christmas backdrop for the admin auth pages: drifting clouds, colorful Santa riding deer, dropping presents, and snowy hills. */
export default function AdminChristmasScene() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
        background: 'linear-gradient(180deg, #070b14 0%, #0f172a 38%, #1e293b 78%, #0b1120 100%)',
      }}
    >
      {/* Thundersnow sky flash overlay */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 28% 12%, rgba(186, 230, 253, 0.65), rgba(56, 189, 248, 0.22) 45%, transparent 75%)',
          animation: 'thunderFlash 7.5s linear infinite',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 76% 16%, rgba(224, 242, 254, 0.6), rgba(96, 165, 250, 0.2) 45%, transparent 75%)',
          animation: 'thunderFlash 9.8s linear 3.4s infinite',
        }}
      />

      {/* Lightning bolts from storm clouds */}
      <Box
        component="svg"
        viewBox="0 0 80 240"
        sx={{
          position: 'absolute',
          top: 48,
          left: '22%',
          width: 68,
          height: 220,
          filter: 'drop-shadow(0 0 12px rgba(125, 211, 252, 0.95))',
          animation: 'lightningBolt 7.5s linear infinite',
        }}
      >
        <path d="M44 0 L24 88 L42 88 L16 230 L62 114 L40 114 L60 0 Z" fill="#e0f2fe" />
      </Box>
      <Box
        component="svg"
        viewBox="0 0 80 240"
        sx={{
          position: 'absolute',
          top: 56,
          right: '20%',
          width: 58,
          height: 190,
          filter: 'drop-shadow(0 0 12px rgba(147, 197, 253, 0.95))',
          animation: 'lightningBolt 9.8s linear 3.4s infinite',
        }}
      >
        <path d="M36 0 L54 82 L36 82 L60 220 L18 108 L38 108 L22 0 Z" fill="#bae6fd" />
      </Box>
      {/* Drifting fluffy clouds on top */}
      {CLOUDS.map((c, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            top: c.top,
            left: 0,
            opacity: c.opacity,
            filter: 'drop-shadow(0 6px 12px rgba(14, 116, 144, 0.08))',
            animation: `cloudDrift ${c.dur}s linear ${c.delay}s infinite`,
          }}
        >
          <CloudSvg width={c.width} />
        </Box>
      ))}

      {/* Colorful Santa riding reindeer sleigh across the sky */}
      <Box
        sx={{
          position: 'absolute',
          top: { xs: 52, md: 64 },
          left: 0,
          animation: 'sleighGlide 15s linear infinite',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 4,
            borderRadius: 2,
            background: 'linear-gradient(90deg, transparent, rgba(250, 204, 21, 0.9))',
          }}
        />
        <svg width="210" height="72" viewBox="0 0 210 72" fill="none">
          {/* Colorful gift sack in sleigh */}
          <circle cx="24" cy="34" r="10" fill="#16a34a" stroke="#191a1f" strokeWidth="1.5" />
          <rect x="17" y="21" width="9" height="9" rx="1.5" fill="#facc15" stroke="#191a1f" strokeWidth="1.2" />
          <rect x="26" y="23" width="8" height="8" rx="1.5" fill="#3b82f6" stroke="#191a1f" strokeWidth="1.2" />

          {/* Red & gold sleigh */}
          <path d="M12 52V38c0-2 2-4 4-4h18l7-7h18c4 0 8 3 9 8l2 17H12z" fill="#dc2626" stroke="#191a1f" strokeWidth="1.8" />
          <path d="M12 42h57" stroke="#facc15" strokeWidth="2.5" />
          <path d="M6 58c18 4 46 4 64-2" stroke="#eab308" strokeWidth="3.2" strokeLinecap="round" />

          {/* Colorful Santa */}
          <circle cx="46" cy="24" r="7" fill="#fed7aa" stroke="#191a1f" strokeWidth="1.4" />
          {/* Beard */}
          <path d="M40 25c0 6 12 6 12 0z" fill="#ffffff" stroke="#191a1f" strokeWidth="1.2" />
          {/* Santa hat */}
          <path d="M39 20c3-9 11-11 17-7l-2 7H39z" fill="#ef4444" stroke="#191a1f" strokeWidth="1.4" />
          <rect x="38" y="18.5" width="16" height="3.2" rx="1.5" fill="#ffffff" stroke="#191a1f" strokeWidth="1" />
          <circle cx="57" cy="14" r="2.6" fill="#ffffff" stroke="#191a1f" strokeWidth="1" />
          {/* Red coat */}
          <path d="M37 36c1-6 6-8 11-7 4 .8 7 3.5 7 8H37z" fill="#ef4444" stroke="#191a1f" strokeWidth="1.4" />

          {/* Golden reins */}
          <path d="M66 39L122 35M66 43L164 33" stroke="#eab308" strokeWidth="1.6" />

          {/* Reindeer 1 (back) */}
          <g transform="translate(110,18)">
            <path d="M24 12l3-8m0 8l5-6m-4 5l3 1M20 12l-1-6" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="14" cy="25" rx="12" ry="6.5" fill="#b45309" stroke="#191a1f" strokeWidth="1.4" />
            <circle cx="2" cy="23" r="2.5" fill="#fef3c7" stroke="#191a1f" strokeWidth="1" />
            <path d="M21 22l5-8" stroke="#b45309" strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx="29" cy="14" rx="5.5" ry="3.6" fill="#d97706" stroke="#191a1f" strokeWidth="1.4" />
            <path d="M21 20c3 1.2 6 1 8 0" stroke="#16a34a" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M7 29l-4 11M12 31l1 10M19 29l5 10M22 28l7 5" stroke="#78350f" strokeWidth="2.3" strokeLinecap="round" />
          </g>

          {/* Reindeer 2 (Rudolph lead) */}
          <g transform="translate(154,12)">
            <path d="M24 12l3-8m0 8l5-6m-4 5l3 1M20 12l-1-6" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="14" cy="25" rx="12" ry="6.5" fill="#d97706" stroke="#191a1f" strokeWidth="1.4" />
            <circle cx="2" cy="23" r="2.5" fill="#fef3c7" stroke="#191a1f" strokeWidth="1" />
            <path d="M21 22l5-8" stroke="#d97706" strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx="29" cy="14" rx="5.5" ry="3.6" fill="#f59e0b" stroke="#191a1f" strokeWidth="1.4" />
            {/* Red scarf */}
            <path d="M21 20c3 1.2 6 1 8 0" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
            {/* Glowing Rudolph red nose */}
            <circle cx="35.5" cy="14.2" r="2.6" fill="#ef4444" stroke="#191a1f" strokeWidth="1" />
            <circle cx="35.5" cy="14.2" r="5" fill="#ef4444" opacity="0.32" />
            <circle cx="30" cy="13" r="1" fill="#191a1f" />
            <path d="M7 29l-4 11M12 31l1 10M19 29l5 10M22 28l7 5" stroke="#92400e" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        </svg>
      </Box>

      {/* Dropping colorful Christmas presents */}
      {GIFTS.map((g, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            top: 90,
            left: g.left,
            filter: 'drop-shadow(0 4px 6px rgba(25,26,31,0.18))',
            animation: `giftDrop ${g.dur}s ease-in ${g.delay}s infinite`,
          }}
        >
          <GiftSvg box={g.box} ribbon={g.ribbon} />
        </Box>
      ))}

      {/* Fast angled thundersnow flakes */}
      {FLAKES.map((f, idx) => (
        <Box
          key={idx}
          sx={{
            position: 'absolute',
            top: '-6vh',
            left: f.left,
            animation: `blizzardSnow ${f.dur}s linear ${f.delay}s infinite`,
          }}
        >
          <WhiteSnowflake size={f.size} />
        </Box>
      ))}

      {/* Dark snowy hills & decorated pine trees at the bottom */}
      <Box
        component="svg"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        sx={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: { xs: 110, md: 165 }, display: 'block' }}
      >
        <path d="M0 115 Q320 45 720 105 T1440 95 L1440 180 L0 180 Z" fill="#1e293b" />
        <path d="M0 135 Q420 85 880 130 T1440 120 L1440 180 L0 180 Z" fill="#0f172a" />
        {[
          { x: 95, y: 128, s: 1.05 },
          { x: 185, y: 140, s: 1.3 },
          { x: 270, y: 142, s: 0.9 },
          { x: 1170, y: 138, s: 1.15 },
          { x: 1265, y: 130, s: 1.35 },
          { x: 1355, y: 142, s: 0.95 },
        ].map((tr, i) => (
          <g key={i} transform={`translate(${tr.x},${tr.y}) scale(${tr.s})`}>
            <rect x="-4" y="0" width="8" height="16" fill="#78350f" />
            <polygon points="0,-60 -24,-14 24,-14" fill="#15803d" stroke="#191a1f" strokeWidth="1.2" />
            <polygon points="0,-45 -20,-6 20,-6" fill="#16a34a" stroke="#191a1f" strokeWidth="1.2" />
            <polygon points="0,-30 -16,4 16,4" fill="#22c55e" stroke="#191a1f" strokeWidth="1.2" />
            <circle cx="-6" cy="-22" r="2.6" fill="#ef4444" style={{ animation: `lightBlink ${1.8 + i * 0.2}s ease-in-out infinite` }} />
            <circle cx="8" cy="-12" r="2.6" fill="#facc15" style={{ animation: `lightBlink ${2.1 + i * 0.2}s ease-in-out 0.5s infinite` }} />
            <circle cx="-3" cy="-4" r="2.4" fill="#38bdf8" style={{ animation: `lightBlink ${1.6 + i * 0.2}s ease-in-out 1s infinite` }} />
          </g>
        ))}
      </Box>
    </Box>
  );
}
