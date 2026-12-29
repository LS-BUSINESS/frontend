/**
 * Storefront look: warm canvas, white surfaces, the brand orange used sparingly for actions and prices on sale.
 * Radii are px strings on purpose: numeric sx radii multiply the theme's 12px base.
 */
export const SHOP = {
  canvas: '#fbf8f5',
  surface: '#ffffff',
  tint: '#fff3ec',
  tintStrong: '#ffe3d4',
  line: '#efe8e2',
  ink: '#191a1f',
  muted: '#6f6a66',
  /** "NEW" labels; HOT and discounts use the orange primary colour. */
  fresh: '#1f7a5c',
  radius: { xs: '6px', sm: '10px', md: '16px', lg: '24px', pill: '999px' },
  shadow: {
    soft: '0 1px 2px rgba(60,40,20,.04), 0 6px 20px rgba(60,40,20,.06)',
    lift: '0 2px 4px rgba(60,40,20,.05), 0 16px 36px rgba(60,40,20,.12)',
  },
} as const;

/** Full-width white strip under the hero (trust bar, ticker): one shape for both. */
export const stripSx = {
  bgcolor: SHOP.surface,
  border: `1px solid ${SHOP.line}`,
  borderRadius: SHOP.radius.lg,
  p: 0.5,
} as const;

/** Round tinted icon used in the strips. */
export const stripIconSx = {
  width: 36, height: 36, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
  bgcolor: SHOP.tint, color: 'primary.main', '& svg': { fontSize: 19 },
} as const;

/** Clamp a product/category name to `lines` lines. */
export const clampLines = (lines: number) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical' as const,
  overflow: 'hidden',
});
