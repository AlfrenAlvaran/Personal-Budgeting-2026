import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { User } from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";
import { body, handler, ok } from "@/lib/api";
import { resetSchema } from "@/lib/schemas";
import { clientIp, limited } from "@/lib/rateLimit";

export const POST = handler(async (req: Request) => {
  const { token, password } = await body(req, resetSchema);
  if (limited(`reset:${clientIp(req)}`, 10, 15 * 60_000)) return ok({ error: "Too many attempts. Please try again later." }, 429);
  const tokenHash = createHash("sha256").update(token).digest("hex");
  // Single-use: the token is consumed atomically.
  const rec = await PasswordReset.findOneAndDelete({ tokenHash, expiresAt: { $gt: new Date() } });
  if (!rec) return ok({ error: "This reset link is invalid or has expired. Request a new one." }, 400);
  await User.updateOne({ _id: rec.userId }, { $set: { passwordHash: await bcrypt.hash(password, 12) } });
  await PasswordReset.deleteMany({ userId: rec.userId });
  return ok({ ok: true });
});
