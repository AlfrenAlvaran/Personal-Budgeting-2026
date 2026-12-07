import { uid } from "@/lib/auth";
import { Deposit } from "@/models/Deposit";
import { Goal } from "@/models/Goal";
import { body, handler, isValidId, notFound, ok } from "@/lib/api";
import { depositSchema } from "@/lib/schemas";
import { notifyIfGoalReached } from "@/lib/goalCompletion";

export const GET = handler(async (_req: Request, ctx: RouteContext<"/api/goals/[id]/deposits">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const items = await Deposit.find({ goalId: id, userId: await uid() }).sort({ date: -1, createdAt: -1 }).limit(500).lean();
  return ok(items.map((d) => ({ ...d, _id: String(d._id), goalId: String(d.goalId) })));
});

export const POST = handler(async (req: Request, ctx: RouteContext<"/api/goals/[id]/deposits">) => {
  const { id } = await ctx.params;
  const userId = await uid();
  if (!isValidId(id) || !(await Goal.exists({ _id: id, userId }))) return notFound();
  const data = await body(req, depositSchema);
  const d = await Deposit.create({ ...data, goalId: id, userId });
  const goalReached = await notifyIfGoalReached(userId, id);
  return ok({ ...d.toObject(), _id: String(d._id), goalId: id, goalReached }, 201);
});
