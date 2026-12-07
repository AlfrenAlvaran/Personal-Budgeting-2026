import mongoose from "mongoose";
import { Goal } from "@/models/Goal";
import { Deposit } from "@/models/Deposit";
import { User } from "@/models/User";
import { appUrl, goalReachedEmail, sendEmail } from "./email";

/**
 * Call after a deposit is added. When total deposits reach the target, emails the user once.
 * Never throws – saving money must not fail because an email couldn't be sent.
 */
export async function notifyIfGoalReached(userId: string, goalId: string): Promise<boolean> {
  try {
    const goal = await Goal.findOne({ _id: goalId, userId }).lean();
    if (!goal || goal.completedNotifiedAt) return false;
    const [agg] = await Deposit.aggregate<{ total: number }>([
      { $match: { goalId: new mongoose.Types.ObjectId(goalId), userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const saved = Math.round(((agg?.total ?? 0) + Number.EPSILON) * 100) / 100;
    if (saved < goal.targetAmount) return false;

    // Atomically claim the notification so two quick deposits can't both send it.
    const claimed = await Goal.findOneAndUpdate({ _id: goalId, userId, completedNotifiedAt: { $exists: false } }, { $set: { completedNotifiedAt: new Date() } });
    if (!claimed) return false;

    const user = await User.findById(userId).lean();
    if (!user) return false;
    try {
      const mail = goalReachedEmail({ name: user.name, goal: goal.name, account: goal.account ?? "Bank account", target: goal.targetAmount, saved, link: `${appUrl()}/savings` });
      await sendEmail({ to: user.email, ...mail });
    } catch (e) {
      console.error("[goal-completed email] failed, will retry on next deposit", e);
      await Goal.updateOne({ _id: goalId }, { $unset: { completedNotifiedAt: 1 } });
      return false;
    }
    return true;
  } catch (e) {
    console.error("[goal-completed] check failed", e);
    return false;
  }
}

/** Call after a deposit is removed: if the goal dropped below target, allow a future congrats email. */
export async function resetIfBelowTarget(userId: string, goalId: string) {
  try {
    const goal = await Goal.findOne({ _id: goalId, userId }).lean();
    if (!goal?.completedNotifiedAt) return;
    const [agg] = await Deposit.aggregate<{ total: number }>([
      { $match: { goalId: new mongoose.Types.ObjectId(goalId), userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    if ((agg?.total ?? 0) < goal.targetAmount) await Goal.updateOne({ _id: goalId }, { $unset: { completedNotifiedAt: 1 } });
  } catch (e) {
    console.error("[goal-completed] reset failed", e);
  }
}
