import { uid } from "@/lib/auth";
import { Goal } from "@/models/Goal";
import { Deposit } from "@/models/Deposit";
import { handler, isValidId, notFound, ok } from "@/lib/api";
import { goalSchema } from "@/lib/schemas";

export const PATCH = handler(async (req: Request, ctx: RouteContext<"/api/goals/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const raw = await req.json();
  const parsed = goalSchema.partial().parse(raw);
  const update: Record<string, unknown> = Object.fromEntries(Object.entries(parsed).filter(([k]) => k in raw));
  const userId = await uid();
  // A genuinely new target is a new finish line: allow another congrats email.
  const before = "targetAmount" in update ? await Goal.findOne({ _id: id, userId }, "targetAmount").lean() : null;
  const unset = before && before.targetAmount !== update.targetAmount ? { $unset: { completedNotifiedAt: 1 } } : {};
  const g = await Goal.findOneAndUpdate({ _id: id, userId }, { $set: update, ...unset }, { new: true, runValidators: true }).lean();
  return g ? ok({ ...g, _id: String(g._id) }) : notFound();
});

export const DELETE = handler(async (_req: Request, ctx: RouteContext<"/api/goals/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const userId = await uid();
  const g = await Goal.findOneAndDelete({ _id: id, userId });
  if (!g) return notFound();
  await Deposit.deleteMany({ goalId: id, userId });
  return ok({ ok: true });
});
