import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IGoal {
  userId: Types.ObjectId;
  name: string;
  /** Where the money is kept, e.g. "Bank account", "GCash", "Cash" */
  account: string;
  targetAmount: number;
  targetDate?: string; // optional deadline YYYY-MM-DD
  /** Planned contribution: "save X every day/week/month" */
  planAmount: number;
  planFrequency: "daily" | "weekly" | "monthly";
  color: string;
  /** Set once the "goal reached" email has been sent. */
  completedNotifiedAt?: Date;
}

const GoalSchema = new Schema<IGoal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    account: { type: String, trim: true, maxlength: 60, default: "Bank account" },
    targetAmount: { type: Number, required: true, min: 1 },
    targetDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
    planAmount: { type: Number, min: 0, default: 0 },
    planFrequency: { type: String, enum: ["daily", "weekly", "monthly"], default: "daily" },
    color: { type: String, default: "emerald" },
    completedNotifiedAt: { type: Date },
  },
  { timestamps: true },
);

export const Goal: Model<IGoal> = models.Goal || model<IGoal>("Goal", GoalSchema);
