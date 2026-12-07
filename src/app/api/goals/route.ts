import { uid } from "@/lib/auth";
import { Goal } from "@/models/Goal";
import { Deposit } from "@/models/Deposit";
import { body, handler, ok } from "@/lib/api";
import { goalSchema } from "@/lib/schemas";

export const GET = handler(async () => {
  const userId = await uid();
  const [goals, deposits] = await Promise.all([Goal.find({ userId }).sort({ createdAt: -1 }).lean(), Deposit.find({ userId }, "goalId amount date").lean()]);
  const sums = new Map<string, { saved: number; count: number; last: string | null }>();
  for (const d of deposits) {
    const k = String(d.goalId);
    const s = sums.get(k) ?? { saved: 0, count: 0, last: null };
    s.saved += d.amount;
    s.count += 1;
    if (!s.last || d.date > s.last) s.last = d.date;
    sums.set(k, s);
  }
  return ok(
    goals.map((g) => {
      const s = sums.get(String(g._id));
      return { ...g, _id: String(g._id), saved: s?.saved ?? 0, depositCount: s?.count ?? 0, lastDeposit: s?.last ?? null };
    }),
  );
});

export const POST = handler(async (req: Request) => {
  const data = await body(req, goalSchema);
  const g = await Goal.create({ ...data, userId: await uid() });
  return ok({ ...g.toObject(), _id: String(g._id), saved: 0, depositCount: 0, lastDeposit: null }, 201);
});
