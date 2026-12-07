import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IDeposit {
  userId: Types.ObjectId;
  goalId: Types.ObjectId;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

const DepositSchema = new Schema<IDeposit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    goalId: { type: Schema.Types.ObjectId, ref: "Goal", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    note: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true },
);
DepositSchema.index({ date: -1 });

export const Deposit: Model<IDeposit> = models.Deposit || model<IDeposit>("Deposit", DepositSchema);
