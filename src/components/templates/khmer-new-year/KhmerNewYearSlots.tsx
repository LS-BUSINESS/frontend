'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { KHMER_NEW_YEAR_CONFIG } from './config';

/** No side-edge drop flowers so the outer side poster rails remain completely unobstructed. */
export function KhmerStorefrontBackdrop() {
  return null;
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

/** Golden Khmer lotus, Angkor spire, and kbach motif framing the outer wings of the header. */
function KhmerHeaderSymbolSvg({ flip }: { flip?: boolean }) {
  return (
    <svg
      width="136"
      height="56"
      viewBox="0 0 136 56"
      fill="none"
      style={{ transform: flip ? 'scaleX(-1)' : undefined, display: 'block' }}
    >
      {/* Subtle kbach floral scroll */}
      <path
        d="M8 44C22 44 26 30 40 30C52 30 56 42 70 42C82 42 88 32 102 32C112 32 118 38 128 38"
        stroke="#D4A017"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M16 48C28 48 34 38 46 38C56 38 62 46 74 46"
        stroke="#8C1C13"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.28"
      />

      {/* Stylized golden Angkor Wat three-tower silhouette */}
      <g transform="translate(14, 10)" opacity="0.88">
        <path
          d="M22 2L24.5 9H27L25.5 14H29L27.5 20H32V30H12V20H16.5L15 14H18.5L17 9H19.5L22 2Z"
          fill="#D4A017"
        />
        <path
          d="M8 10L10 16H12L11 20H13V30H3V20H5L4 16H6L8 10Z"
          fill="#E5B93E"
        />
        <path
          d="M36 10L38 16H40L39 20H41V30H31V20H33L32 16H34L36 10Z"
          fill="#E5B93E"
        />
        <rect x="0" y="30" width="44" height="3" rx="1.5" fill="#8C1C13" opacity="0.75" />
      </g>

      {/* Golden Khmer lotus & rumduol blossom */}
      <g transform="translate(86, 26)">
        {/* Lotus petals */}
        <path d="M0 -13C3.5 -8 4.5 -3 0 2C-4.5 -3 -3.5 -8 0 -13Z" fill="#D4A017" />
        <path d="M-9 -9C-4 -7 -1 -3 -1 2C-6 0 -9 -4 -9 -9Z" fill="#F5C451" />
        <path d="M9 -9C4 -7 1 -3 1 2C6 0 9 -4 9 -9Z" fill="#F5C451" />
        <path d="M-13 -2C-8 -2 -3 0 -1 3C-6 4 -11 2 -13 -2Z" fill="#8C1C13" opacity="0.78" />
        <path d="M13 -2C8 -2 3 0 1 3C6 4 11 2 13 -2Z" fill="#8C1C13" opacity="0.78" />
        <circle cx="0" cy="1" r="2.4" fill="#FFF8E7" stroke="#8C1C13" strokeWidth="1" />
      </g>

      {/* Small golden sparkles */}
      <circle cx="67" cy="14" r="2" fill="#F5C451" opacity="0.85" />
      <circle cx="114" cy="18" r="2.2" fill="#D4A017" opacity="0.65" />
      <circle cx="122" cy="26" r="1.5" fill="#8C1C13" opacity="0.45" />
    </svg>
  );
}

/** Subtle Khmer New Year symbols (Angkor Wat silhouette, lotus & kbach scroll) in the header wings. */
export function KhmerHeaderDecor() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: { xs: 'none', xl: 'flex' },
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2.5,
        zIndex: 0,
      }}
    >
      <KhmerHeaderSymbolSvg />
      <KhmerHeaderSymbolSvg flip />
    </Box>
  );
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
          sx={{
            fontFamily: 'var(--font-moul), serif',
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
