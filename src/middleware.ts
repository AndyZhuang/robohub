import { NextRequest, NextResponse } from 'next/server';

const SUPPORTED = ['en', 'zh', 'ja', 'ko'];

export function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const seg = pathname.split('/').filter(Boolean)[0];

  if (SUPPORTED.includes(seg)) return undefined;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.includes('.')
  ) {
    return undefined;
  }

  // Try cookie-based locale
  const cookieLocale = req.cookies.get('NEXT_LOCALE')?.value;
  const locale = SUPPORTED.includes(cookieLocale || '') ? cookieLocale! : 'en';

  const url = nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  const res = NextResponse.redirect(url);
  res.cookies.set('NEXT_LOCALE', locale, { path: '/', maxAge: 60 * 60 * 24 * 365 });
  return res;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.).*)'],
};
