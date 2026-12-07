import { uid } from "@/lib/auth";
import { Transaction } from "@/models/Transaction";
import { handler, isValidId, notFound, ok } from "@/lib/api";
import { transactionSchema } from "@/lib/schemas";

export const PATCH = handler(async (req: Request, ctx: RouteContext<"/api/transactions/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const raw = await req.json();
  const parsed = transactionSchema.partial().parse(raw);
  const update = Object.fromEntries(Object.entries(parsed).filter(([k]) => k in raw));
  const t = await Transaction.findOneAndUpdate({ _id: id, userId: await uid() }, update, { new: true, runValidators: true }).lean();
  return t ? ok({ ...t, _id: String(t._id) }) : notFound();
});

export const DELETE = handler(async (_req: Request, ctx: RouteContext<"/api/transactions/[id]">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const t = await Transaction.findOneAndDelete({ _id: id, userId: await uid() });
  return t ? ok({ ok: true }) : notFound();
});
