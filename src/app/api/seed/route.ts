import { uid } from "@/lib/auth";
import { Plan } from "@/models/Plan";
import { Transaction } from "@/models/Transaction";
import { Goal } from "@/models/Goal";
import { Deposit } from "@/models/Deposit";
import { handler, ok } from "@/lib/api";
import { addDays, fromISO, todayISO } from "@/lib/dates";

/**
 * Loads the starter data from your spreadsheet (income estimates, everyday expenses,
 * monthly bills) plus a sample "TV" savings goal. Only runs on an empty database.
 */
export const POST = handler(async () => {
  const userId = await uid();
  const own = (arr: object[]) => arr.map((x) => ({ ...x, userId }));
  const empty = (await Promise.all([Plan.countDocuments({ userId }), Transaction.countDocuments({ userId }), Goal.countDocuments({ userId })])).every((n) => n === 0);
  if (!empty) return ok({ seeded: false, message: "Database already has data" }, 409);

  const plans = await Plan.insertMany(own([
    { type: "income", name: "Gcash Commission", amount: 500, frequency: "daily", daysPerWeek: 7 },
    { type: "income", name: "Link", amount: 250, frequency: "daily", daysPerWeek: 7 },
    { type: "income", name: "Gcash Payment", amount: 100, frequency: "daily", daysPerWeek: 7 },
    { type: "income", name: "Speak", amount: 400, frequency: "weekly", daysPerWeek: 7 },
    { type: "expense", name: "Bus Fare", amount: 388, frequency: "daily", daysPerWeek: 3 },
    { type: "expense", name: "Jeep", amount: 40, frequency: "daily", daysPerWeek: 3 },
    { type: "expense", name: "Contribution for Rent", amount: 2000, frequency: "monthly", daysPerWeek: 7 },
    { type: "expense", name: "Internet", amount: 799, frequency: "monthly", daysPerWeek: 7 },
    { type: "expense", name: "Utility", amount: 1500, frequency: "monthly", daysPerWeek: 7 },
  ]));

  // A couple of weeks of sample activity so the dashboard has something to show.
  const today = todayISO();
  const txs = [];
  for (let i = 13; i >= 0; i--) {
    const date = addDays(today, -i);
    const dow = fromISO(date).getUTCDay();
    const wiggle = (n: number) => Math.round(n * (0.8 + ((i * 37) % 40) / 100));
    txs.push({ type: "income", group: "daily", category: "Gcash Commission", amount: wiggle(500), date });
    txs.push({ type: "income", group: "daily", category: "Link", amount: wiggle(250), date });
    if (i % 2 === 0) txs.push({ type: "income", group: "daily", category: "Gcash Payment", amount: wiggle(100), date });
    if (dow === 1) txs.push({ type: "income", group: "daily", category: "Speak", amount: 400, date });
    if ([1, 3, 5].includes(dow)) {
      txs.push({ type: "expense", group: "daily", category: "Bus Fare", amount: 388, date });
      txs.push({ type: "expense", group: "daily", category: "Jeep", amount: 40, date });
    }
  }
  const monthStart = today.slice(0, 8) + "01";
  txs.push(
    { type: "expense", group: "monthly", category: "Contribution for Rent", amount: 2000, date: monthStart },
    { type: "expense", group: "monthly", category: "Internet", amount: 799, date: monthStart },
  );
  await Transaction.insertMany(own(txs));

  const tv = await Goal.create({
    userId,
    name: "TV",
    account: "Bank account",
    targetAmount: 15000,
    planAmount: 100,
    planFrequency: "daily",
    color: "indigo",
  });
  await Deposit.insertMany(
    [10, 8, 6, 3, 1].map((n) => ({ userId, goalId: tv._id, amount: 100, date: addDays(today, -n), note: "Daily saving" })),
  );

  return ok({ seeded: true, plans: plans.length, transactions: txs.length }, 201);
});
