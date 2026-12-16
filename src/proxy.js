import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function isPublicApiRequest(pathname, method) {
  if (method === 'POST') {
    return (
      pathname === '/api/auth/login' ||
      pathname === '/api/auth/logout' ||
      pathname === '/api/auth/register' ||
      pathname === '/api/enquiries' ||
      pathname === '/api/complaints' ||
      pathname === '/api/orders' ||
      pathname === '/api/career/apply' ||
      pathname === '/api/newsletter'
    );
  }

  if (method === 'GET') {
    const publicPrefixes = [
      '/api/health',
      '/api/public',
      '/api/products',
      '/api/categories',
      '/api/blogs',
      '/api/faqs',
      '/api/gallery',
      '/api/support-center',
    ];
    return publicPrefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
  }

  return false;
}

async function isValidJwtEdge(token) {
  if (!token || token === 'null' || token === 'undefined') return false;
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  let token = request.cookies.get('admin_token')?.value;
  if (!token) {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.toLowerCase().startsWith('bearer ')) {
      token = authHeader.slice(7).trim();
    }
  }

  const hasValidToken = await isValidJwtEdge(token);

  if (pathname.startsWith('/dashboard')) {
    if (!hasValidToken) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  if (pathname === '/admin/login') {
    if (hasValidToken) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  if (pathname.startsWith('/api')) {
    if (!isPublicApiRequest(pathname, request.method) && !hasValidToken) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/login', '/api/:path*'],
};
