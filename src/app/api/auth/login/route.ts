import bcrypt from "bcryptjs";
import { User } from "@/models/User";
import { body, handler, ok } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";
import { setSession } from "@/lib/auth";
import { clientIp, limited } from "@/lib/rateLimit";

// Real hash so unknown emails take the same time as wrong passwords.
const DUMMY = bcrypt.hashSync("not-a-real-password", 12);

export const POST = handler(async (req: Request) => {
  const { email, password } = await body(req, loginSchema);
  if (limited(`login:${clientIp(req)}:${email}`, 10, 15 * 60_000)) return ok({ error: "Too many attempts. Try again in a few minutes." }, 429);
  const user = await User.findOne({ email });
  const valid = await bcrypt.compare(password, user?.passwordHash || DUMMY);
  if (!user || !user.passwordHash || !valid) return ok({ error: "Incorrect email or password. If you signed up with Google, use “Continue with Google”." }, 401);
  await setSession(String(user._id));
  return ok({ id: String(user._id), name: user.name, email: user.email });
});
