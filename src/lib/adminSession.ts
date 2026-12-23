'use client';

import { create } from 'zustand';
import type { AdminInfo, PinChallenge, TokenPair } from './api/types';

/**
 * Admin session (XSS-hardened):
 *  - access token is kept strictly in memory (never written to localStorage)
 *  - refresh token lives exclusively in the backend-set HttpOnly, SameSite=Strict `adm_rt` cookie
 *  - the short-lived pin/otp-pending token lives in sessionStorage during the 3-step sign-in flow
 */
export const REFRESH_COOKIE = 'adm_rt';
const PIN_KEY = 'adm_pin';

interface AdminAuthState {
  accessToken: string | null;
  accessExpiresAt: string | null;
  refreshExpiresAt: string | null;
  admin: AdminInfo | null;
  setTokens: (t: TokenPair) => void;
  clear: () => void;
}

export const useAdminAuth = create<AdminAuthState>()((set) => ({
  accessToken: null,
  accessExpiresAt: null,
  refreshExpiresAt: null,
  admin: null,
  setTokens: (t) => {
    set({
      accessToken: t.accessToken,
      accessExpiresAt: t.accessExpiresAt,
      refreshExpiresAt: t.refreshExpiresAt,
      admin: t.admin,
    });
  },
  clear: () => {
    set({ accessToken: null, accessExpiresAt: null, refreshExpiresAt: null, admin: null });
  },
}));

/** Expiry (ms since epoch) from a JWT payload, without verifying it. */
export function jwtExpiry(token: string | null): number | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function savePinChallenge(c: PinChallenge, email: string) {
  sessionStorage.setItem(PIN_KEY, JSON.stringify({ ...c, email }));
}

export function readPinChallenge(): (PinChallenge & { email: string }) | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PIN_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as PinChallenge & { email: string };
    // For OTP challenges, keep the session token alive until the JWT itself expires (15m)
    // so the user can click "Resend OTP" after the 5-minute OTP code expires.
    const tokenExp = c.pinToken ? jwtExpiry(c.pinToken) : null;
    const hardExp = tokenExp ?? (c.expiresAt ? new Date(c.expiresAt).getTime() : 0);
    if (hardExp < Date.now()) {
      sessionStorage.removeItem(PIN_KEY);
      return null;
    }
    return c;
  } catch {
    return null;
  }
}

export function clearPinChallenge() {
  if (typeof window !== 'undefined') sessionStorage.removeItem(PIN_KEY);
}

/** Keeps post-login redirects inside /admin (blocks open redirects like //evil.com). */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith('/admin') || next.startsWith('/admin/login') || next.startsWith('//')) {
    return '/admin';
  }
  return next;
}
