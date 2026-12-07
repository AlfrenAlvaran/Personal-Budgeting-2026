import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifyToken } from "@/lib/session";

// Only for signed-out visitors; signed-in users are bounced to the dashboard.
const AUTH_PAGES = ["/login", "/register", "/forgot-password"];
// "/" is public: signed-out visitors see the landing page, signed-in users see the dashboard.
// /reset-password is reachable either way (the emailed link must always work).
const PUBLIC_PAGES = ["/", "/reset-password"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const signedIn = !!(await verifyToken(req.cookies.get(COOKIE)?.value).catch(() => null));
  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (!signedIn && !isAuthPage && !PUBLIC_PAGES.includes(pathname)) return NextResponse.redirect(new URL("/login", req.url));
  if (signedIn && isAuthPage) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}

// Pages only: API routes enforce auth themselves and return 401 JSON.
export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"] };
