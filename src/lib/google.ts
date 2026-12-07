import { appUrl } from "./email";

export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const GOOGLE_STATE_COOKIE = "bt_g_state";
export const GOOGLE_VERIFIER_COOKIE = "bt_g_verifier";
export const googleRedirectUri = () => `${appUrl()}/api/auth/google/callback`;

export const GOOGLE_ERRORS: Record<string, string> = {
  google_not_configured: "Google sign-in isn’t set up yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to continue.",
  google_cancelled: "Google sign-in was cancelled.",
  google_unverified: "Your Google email isn’t verified, so we couldn’t sign you in.",
  google_failed: "Google sign-in failed. Please try again.",
};
