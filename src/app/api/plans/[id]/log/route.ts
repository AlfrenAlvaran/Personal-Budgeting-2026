import { uid } from "@/lib/auth";
import { Plan } from "@/models/Plan";
import { Transaction } from "@/models/Transaction";
import { handler, isValidId, notFound, ok } from "@/lib/api";
import { isISO, todayISO } from "@/lib/dates";

/** Log a planned item as a real transaction (one tap, e.g. "Bus fare — today"). */
export const POST = handler(async (req: Request, ctx: RouteContext<"/api/plans/[id]/log">) => {
  const { id } = await ctx.params;
  if (!isValidId(id)) return notFound();
  const userId = await uid();
  const plan = await Plan.findOne({ _id: id, userId });
  if (!plan) return notFound();
  const raw = await req.json().catch(() => ({}));
  const date = isISO(raw?.date) ? raw.date : todayISO();
  const t = await Transaction.create({
    userId,
    type: plan.type,
    group: plan.type === "expense" && plan.frequency === "monthly" ? "monthly" : "daily",
    category: plan.name,
    amount: plan.amount,
    date,
  });
  return ok({ ...t.toObject(), _id: String(t._id) }, 201);
});
