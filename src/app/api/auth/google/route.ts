import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { GOOGLE_STATE_COOKIE, GOOGLE_VERIFIER_COOKIE, googleEnabled, googleRedirectUri } from "@/lib/google";
import { appUrl } from "@/lib/email";

/** Step 1: send the browser to Google (authorization code flow with state + PKCE). */
export async function GET() {
  if (!googleEnabled()) return NextResponse.redirect(`${appUrl()}/login?error=google_not_configured`);
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "true", path: "/api/auth/google", maxAge: 600 };
  res.cookies.set(GOOGLE_STATE_COOKIE, state, opts);
  res.cookies.set(GOOGLE_VERIFIER_COOKIE, verifier, opts);
  return res;
}
