import { uid } from "@/lib/auth";
import { Plan } from "@/models/Plan";
import { body, handler, ok } from "@/lib/api";
import { planSchema } from "@/lib/schemas";

export const GET = handler(async () => {
  const items = await Plan.find({ userId: await uid() }).sort({ type: 1, createdAt: 1 }).lean();
  return ok(items.map((p) => ({ ...p, _id: String(p._id) })));
});

export const POST = handler(async (req: Request) => {
  const data = await body(req, planSchema);
  const p = await Plan.create({ ...data, userId: await uid() });
  return ok({ ...p.toObject(), _id: String(p._id) }, 201);
});
