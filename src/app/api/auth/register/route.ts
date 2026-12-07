import bcrypt from "bcryptjs";
import { User } from "@/models/User";
import { body, handler, ok } from "@/lib/api";
import { registerSchema } from "@/lib/schemas";
import { setSession } from "@/lib/auth";
import { clientIp, limited } from "@/lib/rateLimit";

export const POST = handler(async (req: Request) => {
  const { name, email, password } = await body(req, registerSchema);
  if (limited(`register:${clientIp(req)}`, 10, 60 * 60_000)) return ok({ error: "Too many sign-ups from this network. Try again later." }, 429);
  if (await User.exists({ email })) return ok({ error: "An account with this email already exists" }, 409);
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  await setSession(String(user._id));
  return ok({ id: String(user._id), name, email }, 201);
});
