import { NextResponse, type NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

/**
 * Optimistic route protection only: checks that a Better Auth session cookie
 * exists before letting a request reach a private page. Real authorization is
 * enforced by the client gate (session + role for UX) and, above all, by the
 * Express API (JWT signature + role/isActive read from MongoDB on every call).
 */
const PROTECTED_PREFIXES = ["/dashboard", "/operator", "/admin", "/payment"]

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const needsSession = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (!needsSession) return NextResponse.next()

  const sessionCookie = getSessionCookie(request)
  if (sessionCookie) return NextResponse.next()

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/operator/:path*",
    "/admin/:path*",
    "/payment/:path*",
  ],
}
