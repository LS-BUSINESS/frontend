import { NextResponse, type NextRequest } from 'next/server';

/**
 * Protects /admin/* (except login + PIN pages): redirect to /admin/login when there is no
 * refresh token cookie or it has expired. API calls are still authorised by the backend.
 */
const REFRESH_COOKIE = 'adm_rt';
const PORTAL_COOKIE = 'adm_gate';

function tokenExpiry(token: string): number | null {
  try {
    const part = token.split('.')[1];
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const portalKey = process.env.ADMIN_PORTAL_KEY?.trim();
  const token = req.cookies.get(REFRESH_COOKIE)?.value;
  const exp = token ? tokenExpiry(token) : null;
  const hasValidSession = Boolean(token && exp && exp >= Date.now());

  if (portalKey) {
    const keyParam = req.nextUrl.searchParams.get('key');
    if (keyParam === portalKey) {
      const cleanUrl = req.nextUrl.clone();
      cleanUrl.searchParams.delete('key');
      const res = NextResponse.redirect(cleanUrl);
      res.cookies.set(PORTAL_COOKIE, portalKey, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/admin',
        maxAge: 60 * 60 * 24,
      });
      return res;
    }
    const hasPortalGate = req.cookies.get(PORTAL_COOKIE)?.value === portalKey;
    if (!hasPortalGate && !hasValidSession) {
      return NextResponse.rewrite(new URL('/__not_found', req.url), { status: 404 });
    }
  }

  if (
    pathname.startsWith('/admin/login') ||
    pathname.startsWith('/admin/verify-pin') ||
    pathname.startsWith('/admin/verify-otp')
  ) {
    return NextResponse.next();
  }
  if (!hasValidSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}${token ? '&expired=1' : ''}`;
    const res = NextResponse.redirect(url);
    if (token) res.cookies.delete(REFRESH_COOKIE);
    return res;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
