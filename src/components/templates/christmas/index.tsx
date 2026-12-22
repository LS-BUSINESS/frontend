'use client';

import Box from '@mui/material/Box';
import ChristmasBackdrop from '@/components/shop/ChristmasBackdrop';
import ChristmasBottomScene from '@/components/shop/ChristmasBottomScene';
import AdminChristmasScene from '@/components/admin/AdminChristmasScene';
import ChristmasHeaderDecor from './ChristmasHeaderDecor';
import type { UiTemplateDefinition } from '../types';

/** Preview artwork for the Christmas template card: white inner frame, snowman & snowflakes. */
function ChristmasPreviewOverlay() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        border: '2px solid #ffffff',
        borderRadius: 'inherit',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.45)',
        overflow: 'hidden',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 300 64"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        {/* Falling snow dots & crisp snowflake crystals */}
        <g fill="#ffffff" opacity="0.92">
          <circle cx="88" cy="14" r="2" />
          <circle cx="114" cy="28" r="1.5" />
          <circle cx="138" cy="11" r="2.2" />
          <circle cx="166" cy="22" r="1.6" />
          <circle cx="192" cy="12" r="2" />
          <circle cx="226" cy="18" r="1.8" />
          <circle cx="248" cy="29" r="1.5" />
          <circle cx="72" cy="40" r="1.4" />
          <circle cx="122" cy="45" r="1.8" />
          <circle cx="240" cy="44" r="1.6" />
        </g>
        <g stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.9">
          <path d="M102 18v6M99 21h6M100 19l4 4M104 19l-4 4" />
          <path d="M178 13v6M175 16h6M176 14l4 4M180 14l-4 4" />
          <path d="M236 10v6M233 13h6M234 11l4 4M238 11l-4 4" />
        </g>

        {/* Soft snowy ground */}
        <path d="M0 56 Q75 48 150 54 T300 52 L300 64 L0 64 Z" fill="#ffffff" opacity="0.95" />

        {/* Cute snowman with white body, top hat, red scarf & carrot nose */}
        <g transform="translate(142, 8)">
          {/* Bottom & middle snowballs */}
          <circle cx="16" cy="41" r="11" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
          <circle cx="16" cy="26" r="8" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
          {/* Head */}
          <circle cx="16" cy="15" r="5.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
          {/* Top hat */}
          <rect x="9.5" y="9" width="13" height="2.2" rx="1" fill="#0f172a" />
          <rect x="11.8" y="3.2" width="8.4" height="6" rx="1" fill="#0f172a" />
          <rect x="11.8" y="7.5" width="8.4" height="1.5" fill="#ef4444" />
          {/* Eyes & buttons */}
          <circle cx="14.2" cy="14" r="0.9" fill="#0f172a" />
          <circle cx="17.8" cy="14" r="0.9" fill="#0f172a" />
          <circle cx="16" cy="24" r="1" fill="#0f172a" />
          <circle cx="16" cy="28" r="1" fill="#0f172a" />
          {/* Carrot nose */}
          <path d="M16.5 15.6 L22 16.5 L16.5 17.5 Z" fill="#ff6d33" />
          {/* Red scarf */}
          <path d="M11 20 C14 21.5 18 21.5 21 20" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19 20.5 L21.5 27" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
          {/* Stick arms */}
          <path d="M8.5 25 L2 20 M23.5 25 L30 20" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>
    </Box>
  );
}

/** Gliding Rudolph reindeer across the top announcement bar. */
function ChristmasTopBarDecor() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: 2,
        left: 0,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        animation: 'headerDeerGlide 16s linear infinite',
      }}
    >
      <Box sx={{ width: 34, height: 2, borderRadius: 2, background: 'linear-gradient(90deg, transparent, rgba(253,230,138,0.85))' }} />
      <svg width="42" height="28" viewBox="0 0 42 28" fill="none">
        <path d="M27 8l2-5m0 5l4-4m-3 3l2 1M24 8l-1-4m1 4l-3-2" stroke="#fde68a" strokeWidth="1.3" strokeLinecap="round" />
        <ellipse cx="18" cy="17" rx="8.5" ry="4.5" fill="#d97706" />
        <circle cx="9" cy="15" r="2" fill="#fef3c7" />
        <path d="M23 15l4-5" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="29" cy="10" rx="4.2" ry="3" fill="#f59e0b" />
        <path d="M22 14.5c2 1 4.5 1 6 0" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="33.5" cy="10.2" r="1.9" fill="#ef4444" />
        <circle cx="33.5" cy="10.2" r="3.4" fill="#ef4444" opacity="0.35" />
        <circle cx="29.5" cy="9.2" r="0.8" fill="#191a1f" />
        <path d="M13 20l-3 6M16 21l0 5M22 20l4 5M24 19l5 3" stroke="#b45309" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </Box>
  );
}

export const christmasTemplate: UiTemplateDefinition = {
  id: 'christmas',
  label: 'Merry Christmas',
  description: 'Snowfall, Santa & Frozen Queen header silhouettes, winter footer scene, music box & dark thunder-snow admin login.',
  previewGradient: 'linear-gradient(135deg, #0b132b 0%, #1c2541 48%, #b91c1c 100%)',
  badge: 'Seasonal',
  darkAdminAuth: true,
  StorefrontBackdrop: ChristmasBackdrop,
  TopBarDecor: ChristmasTopBarDecor,
  HeaderDecor: ChristmasHeaderDecor,
  BottomScene: ChristmasBottomScene,
  AdminAuthBackdrop: AdminChristmasScene,
  PreviewOverlay: ChristmasPreviewOverlay,
};

