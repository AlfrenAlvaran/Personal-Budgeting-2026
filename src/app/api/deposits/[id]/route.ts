import { uid } from "@/lib/auth";
import { Deposit } from "@/models/Deposit";
import { handler, isValidId, notFound, ok } from "@/lib/api";
import { resetIfBelowTarget } from "@/lib/goalCompletion";

export const DELETE = handler(async (_req: Request, ctx: RouteContext<"/api/deposits/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const userId = await uid();
  const d = await Deposit.findOneAndDelete({ _id: id, userId });
  if (!d) return notFound();
  await resetIfBelowTarget(userId, String(d.goalId));
  return ok({ ok: true });
});
