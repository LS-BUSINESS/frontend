/**
 * Runtime configuration.
 *  - NEXT_PUBLIC_API_URL: "/api" behind nginx (default), or "http://localhost:8080/api" in dev
 *  - NEXT_PUBLIC_SITE_URL: public site origin (used for metadata and as a fallback for links)
 * Shop name / contacts / bot username come from the backend at runtime (GET /api/shop).
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const DEFAULT_SHOP_NAME = process.env.NEXT_PUBLIC_SHOP_NAME || 'LS Beauty Shop';

/** Origin of the backend (for /uploads/... images) — empty when the API is same-origin. */
export const API_ORIGIN = (() => {
  if (/^https?:\/\//.test(API_URL)) {
    try {
      return new URL(API_URL).origin;
    } catch {
      return '';
    }
  }
  return '';
})();

/** Resolves an image path: absolute URLs as-is, /uploads/... from the backend, others from this site. */
export function assetUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  if (path.startsWith('/uploads/')) return `${API_ORIGIN}${path}`;
  return path;
}

export function siteOrigin(): string {
  if (typeof window !== 'undefined') return window.location.origin;
  return SITE_URL;
}
