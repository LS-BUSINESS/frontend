'use client';

import { Moul } from 'next/font/google';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { KHMER_NEW_YEAR_CONFIG } from './config';

const khmerMoul = Moul({
  subsets: ['khmer'],
  weight: '400',
});

/** Delicate jasmine garland SVG draped along the left/right edges of the page. */
function JasmineGarlandSvg({ flip }: { flip?: boolean }) {
  const beads = [10, 22, 34, 46, 58, 70, 82, 94, 106, 118, 130, 142, 154, 166, 178, 190];
  return (
    <svg
      width="56"
      height="210"
      viewBox="0 0 56 210"
      fill="none"
      style={{ transform: flip ? 'scaleX(-1)' : undefined, display: 'block' }}
    >
      {/* Subtle vertical jasmine strands */}
      {[12, 26, 40].map((x, strandIdx) => (
        <g key={x} opacity={strandIdx === 1 ? 0.95 : 0.78}>
          <line x1={x} y1="0" x2={x} y2={198 - strandIdx * 16} stroke="#E7DEC8" strokeWidth="1.2" />
          {beads.slice(0, 15 - strandIdx * 2).map((y) => (
            <circle key={y} cx={x} cy={y} r="3.2" fill="#FFFDF7" stroke="#E5D5B5" strokeWidth="0.7" />
          ))}
        </g>
      ))}
      {/* Golden rumduol / jasmine accent blossoms */}
      <g transform="translate(36, 98)">
        <circle cx="0" cy="-6" r="4.5" fill="#F5C451" />
        <circle cx="6" cy="2" r="4.5" fill="#F5C451" />
        <circle cx="-6" cy="2" r="4.5" fill="#F5C451" />
        <circle cx="0" cy="0" r="2.2" fill="#D4A017" />
      </g>
      <g transform="translate(18, 156)">
        <circle cx="0" cy="-5.5" r="4" fill="#F5C451" />
        <circle cx="5.5" cy="2" r="4" fill="#F5C451" />
        <circle cx="-5.5" cy="2" r="4" fill="#F5C451" />
        <circle cx="0" cy="0" r="2" fill="#D4A017" />
      </g>
    </svg>
  );
}

/** Clean jasmine garlands (Phka Mlis) framing the top-left and top-right edges. */
export function KhmerStorefrontBackdrop() {
  return (
    <>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'block' },
          position: 'fixed',
          top: 108,
          left: 10,
          pointerEvents: 'none',
          zIndex: 2,
          animation: 'ornamentSway 7s ease-in-out infinite',
          transformOrigin: 'top center',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <JasmineGarlandSvg />
      </Box>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'block' },
          position: 'fixed',
          top: 108,
          right: 10,
          pointerEvents: 'none',
          zIndex: 2,
          animation: 'ornamentSway 7.4s ease-in-out infinite',
          transformOrigin: 'top center',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <JasmineGarlandSvg flip />
      </Box>
    </>
  );
}

/** Small golden rumduol blossoms accenting the top announcement bar. */
export function KhmerTopBarDecor() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: { xs: 'none', sm: 'flex' },
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 660, display: 'flex', justifyContent: 'space-between', px: 2 }}>
        <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
          <circle cx="8" cy="9" r="3.4" fill="#F5C451" />
          <circle cx="17" cy="6" r="2.6" fill="#FDE68A" />
          <circle cx="18" cy="12" r="2.6" fill="#D4A017" />
        </svg>
        <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
          <circle cx="18" cy="9" r="3.4" fill="#F5C451" />
          <circle cx="9" cy="6" r="2.6" fill="#FDE68A" />
          <circle cx="8" cy="12" r="2.6" fill="#D4A017" />
        </svg>
      </Box>
    </Box>
  );
}

/** Header remains clean & unchanged per requirements (no clutter inside header). */
export function KhmerHeaderDecor() {
  return null;
}

/**
 * High-resolution Angkor Wat golden sunrise scene above the footer with a smooth top opacity fade
 * and crisp Khmer Moul calligraphy shifted cleanly down into the sky above the temple towers.
 */
export function KhmerBottomScene() {
  return (
    <Box
      component="section"
      aria-label="រីករាយឆ្នាំថ្មី ប្រពៃណីខ្មែរ — Angkor Wat golden sunrise"
      sx={{
        position: 'relative',
        zIndex: 1,
        mt: { xs: 6, md: 9 },
        width: '100%',
        bgcolor: '#2A1810',
        overflow: 'hidden',
      }}
    >
      <Box
        component="img"
        src={KHMER_NEW_YEAR_CONFIG.assets.angkorSunrise}
        alt="រីករាយឆ្នាំថ្មី ប្រពៃណីខ្មែរ — Golden Angkor Wat reflected in a lotus pond framed by Khmer jasmine and rumduol blossoms"
        loading="lazy"
        sx={{
          width: '100%',
          height: 'auto',
          display: 'block',
        }}
      />

      {/* Smooth top opacity blend into the page canvas */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: { xs: '22%', md: '26%' },
          background:
            'linear-gradient(180deg, #F6F6F8 0%, rgba(246, 246, 248, 0.72) 28%, rgba(246, 246, 248, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Crisp Khmer Moul greeting shifted down cleanly below the top fade */}
      <Box
        sx={{
          position: 'absolute',
          top: { xs: '11%', sm: '13%', md: '14%' },
          left: 0,
          right: 0,
          textAlign: 'center',
          px: 2,
          pointerEvents: 'none',
        }}
      >
        <Typography
          className={khmerMoul.className}
          sx={{
            fontSize: { xs: '20px', sm: '30px', md: '44px', lg: '52px' },
            lineHeight: 1.5,
            color: '#FFFFFF',
            textShadow: '0 3px 16px rgba(140, 28, 19, 0.55), 0 1px 4px rgba(0, 0, 0, 0.35)',
          }}
        >
          រីករាយឆ្នាំថ្មី ប្រពៃណីខ្មែរ
        </Typography>
      </Box>
    </Box>
  );
}

/** Golden Angkor sunrise backdrop for Admin Login when Khmer New Year is active. */
export function KhmerAdminAuthBackdrop() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <Box
        component="img"
        src={KHMER_NEW_YEAR_CONFIG.assets.angkorSunrise}
        alt=""
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          filter: 'brightness(0.62) saturate(1.1)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(140,28,19,0.48) 0%, rgba(25,12,8,0.68) 100%)',
        }}
      />
    </Box>
  );
}

/** Preview artwork inside the Admin UI Template switcher card. */
export function KhmerPreviewOverlay() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        border: `2px solid ${KHMER_NEW_YEAR_CONFIG.colors.gold}`,
        borderRadius: 'inherit',
        overflow: 'hidden',
      }}
    >
      <Box
        component="img"
        src={KHMER_NEW_YEAR_CONFIG.assets.angkorSunrise}
        alt=""
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 45%',
          opacity: 0.72,
        }}
      />
    </Box>
  );
}
