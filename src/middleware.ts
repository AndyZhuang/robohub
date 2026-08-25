import { NextRequest, NextResponse } from 'next/server';

// Simple locale routing middleware
export function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;

  // Skip if already has a locale prefix
  const seg = pathname.split('/').filter(Boolean)[0];
  if (seg === 'en' || seg === 'zh') {
    return undefined;
  }

  // Skip API, static, _next
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.includes('.')
  ) {
    return undefined;
  }

  // Redirect to default locale
  const locale = 'en';
  const url = nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.).*)'],
};
