'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const STARS = [
  { left: '6%', top: '16%', size: 10, delay: 0.2 },
  { left: '14%', top: '28%', size: 7, delay: 1.1 },
  { left: '23%', top: '12%', size: 12, delay: 0.6 },
  { left: '34%', top: '24%', size: 8, delay: 1.8 },
  { left: '46%', top: '14%', size: 11, delay: 0.4 },
  { left: '58%', top: '22%', size: 9, delay: 1.4 },
  { left: '69%', top: '13%', size: 13, delay: 0.9 },
  { left: '78%', top: '27%', size: 8, delay: 2.0 },
  { left: '88%', top: '15%', size: 11, delay: 0.3 },
  { left: '94%', top: '29%', size: 9, delay: 1.6 },
];

const SCENE_FLAKES = [
  { left: '8%', dur: 7, delay: 0 },
  { left: '19%', dur: 9, delay: 2 },
  { left: '31%', dur: 8, delay: 1 },
  { left: '44%', dur: 10, delay: 3 },
  { left: '56%', dur: 7.5, delay: 0.5 },
  { left: '68%', dur: 9.5, delay: 2.5 },
  { left: '80%', dur: 8.5, delay: 1.2 },
  { left: '92%', dur: 7, delay: 3.4 },
];

/** Dedicated scenic Christmas winter wonderland animation band at the bottom of the storefront. */
export default function ChristmasBottomScene() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        zIndex: 1,
        mt: 8,
        height: { xs: 250, sm: 310, md: 370 },
        overflow: 'hidden',
        background:
          'linear-gradient(180deg, rgba(246,246,248,0) 0%, rgba(191,219,254,0.42) 14%, #1e293b 48%, #191a1f 100%)',
      }}
    >
      {/* Drifting northern lights / holiday aurora */}
      <Box
        sx={{
          position: 'absolute',
          top: '10%',
          left: '12%',
          width: '44%',
          height: 150,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(16,185,129,0.14) 55%, transparent 75%)',
          filter: 'blur(26px)',
          animation: 'auroraDrift 8s ease-in-out infinite',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '14%',
          right: '10%',
          width: '42%',
          height: 150,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,109,51,0.28) 0%, rgba(251,191,36,0.16) 55%, transparent 75%)',
          filter: 'blur(28px)',
          animation: 'auroraDrift 9.5s ease-in-out 1.5s infinite reverse',
        }}
      />

      {/* Twinkling stars */}
      {STARS.map((st, idx) => (
        <Box
          key={idx}
          component="svg"
          viewBox="0 0 24 24"
          sx={{
            position: 'absolute',
            left: st.left,
            top: st.top,
            width: st.size,
            height: st.size,
            color: idx % 3 === 0 ? '#fde68a' : '#e0f2fe',
            animation: `starTwinkle ${2.6 + (idx % 4) * 0.5}s ease-in-out ${st.delay}s infinite`,
          }}
        >
          <path fill="currentColor" d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
        </Box>
      ))}

      {/* Glowing full winter moon */}
      <Box
        sx={{
          position: 'absolute',
          top: { xs: 36, md: 48 },
          right: { xs: '10%', md: '14%' },
          width: { xs: 44, md: 60 },
          height: { xs: 44, md: 60 },
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #fffbeb 0%, #fde68a 65%, #f59e0b 100%)',
          boxShadow: '0 0 40px 10px rgba(253, 230, 138, 0.35)',
        }}
      />

      {/* Gliding Santa sleigh + reindeer silhouette with stardust trail */}
      <Box
        sx={{
          position: 'absolute',
          top: { xs: 52, md: 68 },
          left: 0,
          animation: 'sleighGlide 18s linear infinite',
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 3,
            borderRadius: 2,
            background: 'linear-gradient(90deg, transparent, rgba(253,230,138,0.85))',
          }}
        />
        <svg width="110" height="34" viewBox="0 0 110 34" fill="none">
          {/* Sleigh */}
          <path d="M6 22h20l4-8h6l-2 10H10c-3 0-5-2-4-4z" fill="#ef4444" />
          <path d="M4 26c8 2 22 2 30-1" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="17" cy="14" r="4" fill="#fca5a5" />
          <path d="M13 12l4-5 5 5z" fill="#dc2626" />
          {/* Reins */}
          <path d="M34 19L64 16M34 21L86 15" stroke="rgba(253,230,138,0.65)" strokeWidth="1" />
          {/* Reindeer 1 */}
          <ellipse cx="66" cy="18" rx="7" ry="4" fill="#fde68a" />
          <circle cx="74" cy="13" r="3" fill="#fde68a" />
          <path d="M74 10l2-4m0 4l3-3M62 21l-2 6M70 21l2 6" stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round" />
          {/* Reindeer 2 (Rudolph) */}
          <ellipse cx="90" cy="16" rx="7" ry="4" fill="#fef3c7" />
          <circle cx="98" cy="11" r="3" fill="#fef3c7" />
          <circle cx="102" cy="11" r="1.6" fill="#ef4444" />
          <path d="M98 8l2-4m0 4l3-3M86 19l-2 6M94 19l2 6" stroke="#fef3c7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </Box>

      {/* Subtle holiday greeting */}
      <Typography
        sx={{
          position: 'absolute',
          top: { xs: 28, md: 42 },
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: { xs: 12, sm: 13.5 },
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'rgba(254, 243, 199, 0.82)',
          textShadow: '0 2px 12px rgba(0,0,0,0.45)',
          whiteSpace: 'nowrap',
        }}
      >
        ✦ Happy Holidays · LS Beauty ✦
      </Typography>

      {/* Scene snowflakes */}
      {SCENE_FLAKES.map((f, idx) => (
        <Box
          key={idx}
          sx={{
            position: 'absolute',
            top: '-10%',
            left: f.left,
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.85)',
            boxShadow: '0 0 6px rgba(255,255,255,0.8)',
            animation: `snowFall ${f.dur}s linear ${f.delay}s infinite`,
          }}
        />
      ))}

      {/* Cozy winter landscape SVG (snowy hills, glowing trees, cabin with chimney smoke) */}
      <Box
        component="svg"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: { xs: 150, sm: 185, md: 220 },
          display: 'block',
        }}
      >
        {/* Far snowy hills */}
        <path d="M0 150 Q260 80 540 135 T1080 120 T1440 145 L1440 220 L0 220 Z" fill="#273449" />
        <path d="M0 175 Q360 115 740 165 T1440 155 L1440 220 L0 220 Z" fill="#1f2937" />

        {/* Left pine trees */}
        {[
          { x: 110, y: 152, s: 1.0 },
          { x: 185, y: 164, s: 1.25 },
          { x: 260, y: 168, s: 0.9 },
          { x: 1160, y: 164, s: 1.15 },
          { x: 1245, y: 156, s: 1.35 },
          { x: 1335, y: 166, s: 0.95 },
        ].map((tr, i) => (
          <g key={i} transform={`translate(${tr.x},${tr.y}) scale(${tr.s})`}>
            <rect x="-4" y="0" width="8" height="16" fill="#78350f" />
            <polygon points="0,-64 -26,-16 26,-16" fill="#065f46" />
            <polygon points="0,-48 -22,-8 22,-8" fill="#047857" />
            <polygon points="0,-32 -18,4 18,4" fill="#059669" />
            {/* Snow cap */}
            <polygon points="0,-64 -9,-48 9,-48" fill="#e2e8f0" opacity="0.9" />
            {/* Twinkling ornaments */}
            <circle cx="-8" cy="-24" r="2.6" fill="#fbbf24" style={{ animation: `lightBlink ${1.8 + i * 0.3}s ease-in-out infinite` }} />
            <circle cx="9" cy="-14" r="2.6" fill="#f87171" style={{ animation: `lightBlink ${2.1 + i * 0.2}s ease-in-out 0.6s infinite` }} />
            <circle cx="-4" cy="-6" r="2.4" fill="#38bdf8" style={{ animation: `lightBlink ${1.6 + i * 0.25}s ease-in-out 1.1s infinite` }} />
          </g>
        ))}

        {/* Cozy glowing winter cabin (center-left) */}
        <g transform="translate(690,148)">
          {/* Chimney */}
          <rect x="26" y="-36" width="10" height="22" fill="#475569" />
          <circle cx="31" cy="-42" r="5" fill="#cbd5e1" style={{ animation: 'chimneySmoke 3.4s ease-out infinite' }} />
          <circle cx="31" cy="-42" r="4" fill="#e2e8f0" style={{ animation: 'chimneySmoke 3.4s ease-out 1.7s infinite' }} />
          {/* Cabin body */}
          <rect x="-26" y="-12" width="68" height="36" rx="2" fill="#7c2d12" />
          {/* Snowy roof */}
          <polygon points="-36,-10 8,-40 52,-10" fill="#e2e8f0" />
          {/* Glowing warm windows */}
          <rect x="-14" y="-2" width="14" height="14" rx="2" fill="#fde047" />
          <rect x="16" y="-2" width="14" height="14" rx="2" fill="#fde047" />
          <rect x="2" y="4" width="10" height="20" rx="1" fill="#451a03" />
        </g>

        {/* Foreground snow bank blending into #191a1f footer */}
        <path d="M0 192 Q320 162 720 186 T1440 176 L1440 220 L0 220 Z" fill="#191a1f" />
      </Box>
    </Box>
  );
}
