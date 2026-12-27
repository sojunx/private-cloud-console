import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { parseSessionCookie, SESSION_COOKIE } from "@/lib/session-cookie"

export function proxy(request: NextRequest) {
  const signedIn =
    parseSessionCookie(request.cookies.get(SESSION_COOKIE)?.value) !== null
  const onLogin = request.nextUrl.pathname === "/login"
  if (!signedIn && !onLogin)
    return NextResponse.redirect(new URL("/login", request.url))
  if (signedIn && onLogin)
    return NextResponse.redirect(new URL("/dashboard", request.url))
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
