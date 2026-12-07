import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IPlan {
  userId: Types.ObjectId;
  type: "income" | "expense";
  name: string;
  amount: number;
  frequency: "daily" | "weekly" | "monthly";
  /** For daily items: how many days per week it applies (1-7). */
  daysPerWeek: number;
  active: boolean;
}

const PlanSchema = new Schema<IPlan>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: 0 },
    frequency: { type: String, enum: ["daily", "weekly", "monthly"], required: true },
    daysPerWeek: { type: Number, min: 1, max: 7, default: 7 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Plan: Model<IPlan> = models.Plan || model<IPlan>("Plan", PlanSchema);
