import { uid } from "@/lib/auth";
import { Plan } from "@/models/Plan";
import { handler, isValidId, notFound, ok } from "@/lib/api";
import { planSchema } from "@/lib/schemas";

export const PATCH = handler(async (req: Request, ctx: RouteContext<"/api/plans/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const raw = await req.json();
  const parsed = planSchema.partial().parse(raw);
  const update = Object.fromEntries(Object.entries(parsed).filter(([k]) => k in raw));
  const p = await Plan.findOneAndUpdate({ _id: id, userId: await uid() }, update, { new: true, runValidators: true }).lean();
  return p ? ok({ ...p, _id: String(p._id) }) : notFound();
});

export const DELETE = handler(async (_req: Request, ctx: RouteContext<"/api/plans/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const p = await Plan.findOneAndDelete({ _id: id, userId: await uid() });
  return p ? ok({ ok: true }) : notFound();
});
