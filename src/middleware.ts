import { NextResponse, type NextRequest } from 'next/server';

/**
 * 1. Per-request cryptographic CSP nonce for all HTML pages (eliminates script-src 'unsafe-inline').
 *    Next.js 14 reads the `Content-Security-Policy` / `x-nonce` request headers and automatically
 *    attaches the nonce to its inline hydration scripts.
 * 2. Protects /admin/*:
 *    - Dynamic HMAC-SHA256 portal gate when ADMIN_PORTAL_KEY is configured.
 *    - Cryptographic HS256 verification of the HttpOnly `adm_rt` refresh JWT.
 */
const REFRESH_COOKIE = 'adm_rt';
const PORTAL_COOKIE = 'adm_gate';
const GATE_COOKIE_TTL_SECONDS = 60 * 60 * 24;
const JWT_ISSUER = 'cosmetics-shop';

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function buildCsp(nonce: string, isHttps: boolean): string {
  const isDev = process.env.NODE_ENV !== 'production';
  const scriptSrc = isDev
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`;
  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];
  if (isHttps) directives.push('upgrade-insecure-requests');
  return directives.join('; ') + ';';
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacBase64Url(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

/** Verifies backend-issued HS256 refresh JWT (key = SHA-256(JWT_SECRET), matching JwtService.java). */
async function verifyRefreshJwt(token: string | undefined, jwtSecret: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now()) return false;
    if (payload.typ !== 'refresh' || payload.iss !== JWT_ISSUER) return false;
    if (!jwtSecret) return true;
    const enc = new TextEncoder();
    const keyBytes = await crypto.subtle.digest('SHA-256', enc.encode(jwtSecret));
    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${parts[0]}.${parts[1]}`));
    const expected = toBase64Url(new Uint8Array(sig));
    return timingSafeEqual(expected, parts[2]);
  } catch {
    return false;
  }
}

/** Verifies 5-minute Telegram-issued link token: `<expiresSec>.<nonceHex>.<hmac>` */
async function verifyPortalLinkToken(secret: string, raw: string): Promise<boolean> {
  const parts = raw.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  if (!/^\d{10,12}$/.test(expStr) || !/^[a-f0-9]{16,64}$/i.test(nonce) || !sig) return false;
  const expSec = Number(expStr);
  if (!Number.isFinite(expSec) || expSec < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacBase64Url(secret, `portal:${expStr}:${nonce}`);
  return timingSafeEqual(expected, sig);
}

/** Issues signed httpOnly gate cookie value: `<expiresSec>.<hmac>` */
async function signGateCookie(secret: string, expSec: number): Promise<string> {
  const sig = await hmacBase64Url(secret, `gate:${expSec}`);
  return `${expSec}.${sig}`;
}

/** Verifies signed httpOnly gate cookie value. */
async function verifyGateCookie(secret: string, raw: string | undefined): Promise<boolean> {
  if (!raw) return false;
  const parts = raw.split('.');
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  if (!/^\d{10,12}$/.test(expStr) || !sig) return false;
  const expSec = Number(expStr);
  if (!Number.isFinite(expSec) || expSec < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacBase64Url(secret, `gate:${expStr}`);
  return timingSafeEqual(expected, sig);
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isHttps =
    req.nextUrl.protocol === 'https:' ||
    req.headers.get('x-forwarded-proto')?.split(',')[0].trim().toLowerCase() === 'https' ||
    process.env.SITE_URL?.trim().toLowerCase().startsWith('https://') === true ||
    process.env.NODE_ENV === 'production';

  const nonce = generateNonce();
  const csp = buildCsp(nonce, isHttps);

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const withCsp = (res: NextResponse) => {
    res.headers.set('Content-Security-Policy', csp);
    return res;
  };

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const portalKey = process.env.ADMIN_PORTAL_KEY?.trim();
    const jwtSecret = process.env.JWT_SECRET?.trim();
    const token = req.cookies.get(REFRESH_COOKIE)?.value;
    const hasValidSession = await verifyRefreshJwt(token, jwtSecret);

    if (portalKey) {
      const keyParam = req.nextUrl.searchParams.get('key');
      if (keyParam) {
        const validLink = await verifyPortalLinkToken(portalKey, keyParam);
        if (!validLink) {
          return withCsp(NextResponse.rewrite(new URL('/__not_found', req.url), { status: 404 }));
        }
        const cleanUrl = req.nextUrl.clone();
        cleanUrl.searchParams.delete('key');
        const res = NextResponse.redirect(cleanUrl);
        const cookieExp = Math.floor(Date.now() / 1000) + GATE_COOKIE_TTL_SECONDS;
        const signedCookie = await signGateCookie(portalKey, cookieExp);
        res.cookies.set(PORTAL_COOKIE, signedCookie, {
          httpOnly: true,
          sameSite: 'lax',
          secure: isHttps,
          path: '/admin',
          maxAge: GATE_COOKIE_TTL_SECONDS,
        });
        return withCsp(res);
      }

      const hasPortalGate = await verifyGateCookie(portalKey, req.cookies.get(PORTAL_COOKIE)?.value);
      if (!hasPortalGate && !hasValidSession) {
        return withCsp(NextResponse.rewrite(new URL('/__not_found', req.url), { status: 404 }));
      }
    }

    if (
      pathname.startsWith('/admin/login') ||
      pathname.startsWith('/admin/verify-pin') ||
      pathname.startsWith('/admin/verify-otp')
    ) {
      return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
    }
    if (!hasValidSession) {
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = `?next=${encodeURIComponent(pathname + search)}${token ? '&expired=1' : ''}`;
      const res = NextResponse.redirect(url);
      if (token) res.cookies.delete(REFRESH_COOKIE);
      return withCsp(res);
    }
  }

  return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|uploads|banners|demo-products|templates|khmerNewYear|favicon\\.ico|robots\\.txt|sitemap\\.xml|\\.well-known|.*\\.(?:png|jpg|jpeg|webp|svg|ico|gif|mp3|woff2?)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
