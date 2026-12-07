import { User } from "@/models/User";
import { handler, ok } from "@/lib/api";
import { clearSession, uid } from "@/lib/auth";

export const GET = handler(async () => {
  const user = await User.findById(await uid()).lean();
  if (!user) {
    await clearSession();
    return ok({ error: "Not signed in" }, 401);
  }
  return ok({ id: String(user._id), name: user.name, email: user.email });
});
