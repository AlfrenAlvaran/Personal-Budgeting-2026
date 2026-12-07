import { uid } from "@/lib/auth";
import { Transaction } from "@/models/Transaction";
import { body, handler, ok } from "@/lib/api";
import { transactionSchema } from "@/lib/schemas";
import { isISO } from "@/lib/dates";

export const GET = handler(async (req: Request) => {
  const sp = new URL(req.url).searchParams;
  const q: Record<string, unknown> = { userId: await uid() };
  const from = sp.get("from");
  const to = sp.get("to");
  if (isISO(from) || isISO(to)) q.date = { ...(isISO(from) ? { $gte: from } : {}), ...(isISO(to) ? { $lte: to } : {}) };
  const type = sp.get("type");
  if (type === "income" || type === "expense") q.type = type;
  const items = await Transaction.find(q).sort({ date: -1, createdAt: -1 }).limit(1000).lean();
  return ok(items.map((t) => ({ ...t, _id: String(t._id) })));
});

export const POST = handler(async (req: Request) => {
  const data = await body(req, transactionSchema);
  const t = await Transaction.create({ ...data, userId: await uid() });
  return ok({ ...t.toObject(), _id: String(t._id) }, 201);
});
