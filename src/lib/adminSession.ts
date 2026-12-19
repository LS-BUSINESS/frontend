'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AdminInfo, PinChallenge, TokenPair } from './api/types';

/**
 * Admin session:
 *  - access token (15 min) in a persisted store
 *  - refresh token (7 days) in the "adm_rt" cookie, so the Next.js middleware can protect /admin routes
 *  - the pin-pending token (5 min) in sessionStorage between /admin/login and /admin/verify-pin
 */
export const REFRESH_COOKIE = 'adm_rt';
const PIN_KEY = 'adm_pin';

interface AdminAuthState {
  accessToken: string | null;
  accessExpiresAt: string | null;
  admin: AdminInfo | null;
  setTokens: (t: TokenPair) => void;
  clear: () => void;
}

export const useAdminAuth = create<AdminAuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      accessExpiresAt: null,
      admin: null,
      setTokens: (t) => {
        writeRefreshCookie(t.refreshToken, t.refreshExpiresAt);
        set({ accessToken: t.accessToken, accessExpiresAt: t.accessExpiresAt, admin: t.admin });
      },
      clear: () => {
        deleteRefreshCookie();
        set({ accessToken: null, accessExpiresAt: null, admin: null });
      },
    }),
    { name: 'adm_session', storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export function readRefreshToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${REFRESH_COOKIE}=`));
  return match ? decodeURIComponent(match.substring(REFRESH_COOKIE.length + 1)) : null;
}

function writeRefreshCookie(token: string, expiresAt: string) {
  const maxAge = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${REFRESH_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Strict${secure}`;
}

function deleteRefreshCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${REFRESH_COOKIE}=; Path=/; Max-Age=0; SameSite=Strict`;
}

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
    const c = JSON.parse(raw);
    if (new Date(c.expiresAt).getTime() < Date.now()) {
      sessionStorage.removeItem(PIN_KEY);
      return null;
    }
    return c;
  } catch {
    return null;
  }
}

export function clearPinChallenge() {
  sessionStorage.removeItem(PIN_KEY);
}

/** Only same-site admin panel paths are allowed as a post-login redirect target. */
export function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/admin') || next.startsWith('//')) return '/admin';
  if (
    next.startsWith('/admin/login') ||
    next.startsWith('/admin/verify-pin') ||
    next.startsWith('/admin/verify-otp') ||
    next.startsWith('/admin/setup')
  ) {
    return '/admin';
  }
  return next;
}
