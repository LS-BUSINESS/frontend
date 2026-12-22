/**
 * Editable configuration for the Khmer New Year theme.
 * Update the target date here if the official Sangkran date changes,
 * or set NEXT_PUBLIC_KNY_TARGET_ISO / NEXT_PUBLIC_KNY_SONG_URL in env.
 */
export const KHMER_NEW_YEAR_CONFIG = {
  /** Editable target date in Asia/Phnom_Penh (+07:00). */
  targetIso: process.env.NEXT_PUBLIC_KNY_TARGET_ISO || '2027-04-14T00:00:00+07:00',
  /**
   * Path to your [SONG FILE] (e.g. '/audio/khmer-new-year.mp3').
   * Leave empty to hide the "New Year Song" button automatically.
   */
  songUrl: process.env.NEXT_PUBLIC_KNY_SONG_URL || '',
  assets: {
    heroGreeting: '/templates/khmer-new-year/hero-greeting.jpg',
    promoSkincare: '/templates/khmer-new-year/promo-skincare.jpg',
    angkorSunrise: '/templates/khmer-new-year/angkor-sunrise.jpg',
  },
  colors: {
    gold: '#D4A017',
    goldLight: '#F3D27A',
    red: '#8C1C13',
    redDeep: '#6B120C',
    cream: '#FFF8E7',
  },
} as const;
