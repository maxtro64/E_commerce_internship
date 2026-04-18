import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const pathname = req.nextUrl.pathname
    const token = req.nextauth.token
    const role = token?.role || 'User'

    // Only /admin requires Admin role
    const adminOnlyPaths = ['/admin']
    const isAdminPath = adminOnlyPaths.some(path => pathname.startsWith(path))

    if (isAdminPath && role !== 'Admin') {
      return NextResponse.redirect(new URL('/', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        return !!token
      },
    },
  }
)

export const config = {
  // Protect admin, dashboard, checkout, and orders routes
  matcher: ['/admin/:path*', '/dashboard/:path*', '/checkout/:path*', '/orders/:path*'],
}