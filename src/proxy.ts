import { NextRequest, NextResponse } from 'next/server';
import { canCallAdminApi } from '@/lib/admin-api-access';
import { MOVED_ADMIN_PATHS, adminHomeHref, canOpenScreen, screenKeyFromPath } from '@/lib/admin-screens';
import { COOKIE_NAME, resolveLiveSession, verifySessionToken } from '@/lib/auth';
import { findRedirect } from '@/lib/redirects';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith('/admin');
  const isAdminApi = pathname.startsWith('/api/admin');
  const isLoginPage = pathname === '/admin/login';
  const isPublicAuthApi =
    pathname === '/api/admin/auth/login' || pathname === '/api/admin/auth/seed';

  if (isAdminPage || isAdminApi) {
    if (isLoginPage || isPublicAuthApi) {
      return NextResponse.next();
    }

    const token = request.cookies.get(COOKIE_NAME)?.value;
    const verified = token ? await verifySessionToken(token) : null;
    const session = verified ? await resolveLiveSession(verified) : null;

    if (!session) {
      if (isAdminApi) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }

    if (isAdminApi && !canCallAdminApi(session.screens, pathname, request.method)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const moved = isAdminPage ? MOVED_ADMIN_PATHS[pathname] : undefined;
    if (moved) {
      const target = new URL(moved, request.url);
      const url = request.nextUrl.clone();
      url.pathname = target.pathname;
      url.search = target.search;
      return NextResponse.redirect(url);
    }

    const screen = isAdminPage ? screenKeyFromPath(pathname) : null;
    if (screen && !canOpenScreen(session.screens, screen)) {
      const url = request.nextUrl.clone();
      url.pathname = adminHomeHref(session.screens);
      url.search = '';
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // Block direct access to anything under /assets/uploads (resumes, documents,
  // legacy archive HTML) — admin / authenticated download APIs only.
  // Matches production nginx `location ^~ /assets/uploads/ { return 404; }`.
  if (
    pathname.startsWith('/assets/uploads') ||
    pathname.startsWith('/uploads/resumes') ||
    pathname.startsWith('/uploads/documents')
  ) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // CMS redirects for public HTML routes (skip assets/API)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname.startsWith('/assets') ||
    pathname.startsWith('/api')
  ) {
    return NextResponse.next();
  }

  // Legacy static HTML files → Next App Router routes
  const LEGACY_HTML: Record<string, string> = {
    '/index.html': '/',
    '/contact.html': '/contact',
    '/careers.html': '/careers',
    '/certifications.html': '/certifications',
    '/industries.html': '/#industries',
  };
  if (LEGACY_HTML[pathname]) {
    return NextResponse.redirect(new URL(LEGACY_HTML[pathname], request.url), 301);
  }

  // Friendly aliases for the Life at Zigma CMS page (slug life-at-zigma), matched case-insensitively
  const LIFE_ALIASES = new Set(['/lifeatzigma', '/lifeatzigma.html', '/life-at-zigma.html']);
  if (LIFE_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/life-at-zigma';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the 20 Years of Legacy CMS page (slug legacy20yrs)
  const LEGACY_20YRS_ALIASES = new Set(['/legacy', '/legacy.html', '/legacy20yrs.html', '/20-years-of-legacy', '/legacy-20-years']);
  if (LEGACY_20YRS_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/legacy20yrs';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Industries 101 CMS page (slug industries101)
  const INDUSTRIES101_ALIASES = new Set(['/industries101.html', '/industries-101']);
  if (INDUSTRIES101_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/industries101';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Projects 101 CMS page (slug projects101)
  const PROJECTS101_ALIASES = new Set(['/projects101.html', '/projects-101']);
  if (PROJECTS101_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/projects101';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Quality & Safety CMS page (slug qualitysafety)
  const QS_ALIASES = new Set(['/qualitysafety.html', '/quality-safety', '/quality-safety.html', '/quality-and-safety']);
  if (QS_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/qualitysafety';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Solar Solutions CMS page (slug solar)
  const SOLAR_ALIASES = new Set(['/solar.html', '/solar-solutions', '/solar-solutions.html']);
  if (SOLAR_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/solar';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Solar Solution CMS page (slug solar_solution)
  const SOLAR_SOLUTION_ALIASES = new Set(['/solar_solution.html']);
  if (SOLAR_SOLUTION_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/solar_solution';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Power Solution CMS page (slug power_solution)
  const POWER_SOLUTION_ALIASES = new Set(['/power_solution.html', '/power-solution', '/power-solution.html', '/power-continuity-solutions.html']);
  if (POWER_SOLUTION_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/power_solution';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the BESS CMS page (slug bess)
  const BESS_ALIASES = new Set([
    '/bess.html',
    '/battery-energy-storage',
    '/battery-energy-storage.html',
    '/battery-energy-storage-systems',
    '/battery-energy-storage-systems.html',
  ]);
  if (BESS_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/bess';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Maintain / AMC & O&M CMS page (slug maintain)
  const MAINTAIN_ALIASES = new Set([
    '/maintain.html',
    '/amc',
    '/amc.html',
    '/om',
    '/o-and-m',
    '/o-and-m.html',
    '/amc-om',
    '/amc-om.html',
  ]);
  if (MAINTAIN_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/maintain';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Engineering CMS page (slug engineering)
  const ENGINEERING_ALIASES = new Set([
    '/engineering.html',
    '/engineering-design',
    '/engineering-design.html',
    '/engineering-design-technical-services',
    '/engineering-design-technical-services.html',
  ]);
  if (ENGINEERING_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/engineering';
    return NextResponse.redirect(url, 308);
  }

  // Friendly aliases for the Expertise CMS page (slug expertise)
  const EXPERTISE_ALIASES = new Set([
    '/expertise.html',
    '/power-electronics',
    '/industrial-electronics',
    '/industrial-power-electronics',
    '/industrial-electronics-expertise',
  ]);
  if (EXPERTISE_ALIASES.has(pathname.toLowerCase().replace(/\/+$/, ''))) {
    const url = request.nextUrl.clone();
    url.pathname = '/expertise';
    return NextResponse.redirect(url, 308);
  }

  try {
    const hit = await findRedirect(pathname);
    if (hit) {
      const target = hit.to_path.startsWith('http')
        ? hit.to_path
        : new URL(hit.to_path, request.url).toString();
      return NextResponse.redirect(target, hit.status_code as 301 | 302 | 307 | 308);
    }
  } catch {
    /* table may be missing before migrate */
  }

  // Resources became the blog. Runs after the redirect table so older /resources slug renames still resolve first.
  if (pathname === '/resources' || pathname.startsWith('/resources/')) {
    const url = request.nextUrl.clone();
    url.pathname = `/blog${pathname.slice('/resources'.length)}`.replace(/\/+$/, '') || '/blog';
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)',
  ],
};
