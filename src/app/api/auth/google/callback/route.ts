import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { setSession } from "@/lib/auth";
import { appUrl } from "@/lib/email";
import { GOOGLE_STATE_COOKIE, GOOGLE_VERIFIER_COOKIE, googleEnabled, googleRedirectUri } from "@/lib/google";

interface GoogleProfile { sub: string; email?: string; email_verified?: boolean; name?: string; picture?: string }

/** Step 2: Google sends the user back here with ?code=…&state=… */
export async function GET(req: NextRequest) {
  const done = (res: NextResponse) => {
    res.cookies.delete({ name: GOOGLE_STATE_COOKIE, path: "/api/auth/google" });
    res.cookies.delete({ name: GOOGLE_VERIFIER_COOKIE, path: "/api/auth/google" });
    return res;
  };
  const back = (error: string) => done(NextResponse.redirect(`${appUrl()}/login?error=${error}`));
  if (!googleEnabled()) return back("google_not_configured");

  const q = req.nextUrl.searchParams;
  if (q.get("error")) return back("google_cancelled");
  const code = q.get("code");
  const state = q.get("state");
  const savedState = req.cookies.get(GOOGLE_STATE_COOKIE)?.value;
  const verifier = req.cookies.get(GOOGLE_VERIFIER_COOKIE)?.value;
  if (!code || !state || !savedState || state !== savedState || !verifier) return back("google_failed");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: googleRedirectUri(),
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
    });
    if (!tokenRes.ok) return back("google_failed");
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    if (!access_token) return back("google_failed");

    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${access_token}` } });
    if (!infoRes.ok) return back("google_failed");
    const p = (await infoRes.json()) as GoogleProfile;
    if (!p.sub || !p.email || !p.email_verified) return back("google_unverified");
    const email = p.email.trim().toLowerCase();

    await connectDB();
    let user = await User.findOne({ googleId: p.sub });
    if (!user) {
      // Same verified email as an existing account → link it; otherwise create a new one.
      user = await User.findOne({ email });
      if (user) {
        user.googleId = p.sub;
        if (!user.avatar && p.picture) user.avatar = p.picture;
        await user.save();
      } else {
        user = await User.create({ name: (p.name || email.split("@")[0]).slice(0, 80), email, googleId: p.sub, avatar: p.picture });
      }
    }

    await setSession(String(user._id));
    return done(NextResponse.redirect(`${appUrl()}/`));
  } catch (e) {
    console.error("[google] sign-in failed", e);
    return back("google_failed");
  }
}
