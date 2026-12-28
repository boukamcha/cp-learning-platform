import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;

  const isAuthPage = pathname === '/auth/login' || pathname === '/auth/signup';
  const isProtectedRoute = pathname === '/' || pathname.startsWith('/roadmap') || pathname.startsWith('/progress') || pathname.startsWith('/profile') || pathname.startsWith('/leaderboard') || pathname.startsWith('/chatbot');

  // Redirect authenticated users away from auth pages
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Redirect unauthenticated users away from protected route
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/auth/login', '/auth/signup', '/roadmap/:path*', '/progress/:path*', '/profile/:path*', '/leaderboard/:path*', '/chatbot/:path*'],
};
