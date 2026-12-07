import { createHash, randomBytes } from "node:crypto";
import { User } from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";
import { body, handler, ok } from "@/lib/api";
import { forgotSchema } from "@/lib/schemas";
import { appUrl, resetPasswordEmail, sendEmail } from "@/lib/email";
import { clientIp, limited } from "@/lib/rateLimit";

const GENERIC = { ok: true, message: "If an account exists for that email, a reset link is on its way." };

export const POST = handler(async (req: Request) => {
  const { email } = await body(req, forgotSchema);
  if (limited(`forgot:${clientIp(req)}`, 5, 15 * 60_000) || limited(`forgot:${email}`, 3, 15 * 60_000)) {
    return ok({ error: "Too many requests. Please try again in a few minutes." }, 429);
  }
  const user = await User.findOne({ email });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await PasswordReset.deleteMany({ userId: user._id });
    await PasswordReset.create({ userId: user._id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 60 * 60_000) });
    try {
      await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, `${appUrl()}/reset-password?token=${token}`) });
    } catch (e) {
      console.error("[forgot] email failed", e);
    }
  }
  // Same answer whether or not the account exists (no account enumeration).
  return ok(GENERIC);
});
