import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ITransaction {
  userId: Types.ObjectId;
  type: "income" | "expense";
  /** For expenses: "daily" (everyday spending) or "monthly" (bills). Income uses "daily". */
  group: "daily" | "monthly";
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    group: { type: String, enum: ["daily", "monthly"], default: "daily" },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: 0 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    note: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);
TransactionSchema.index({ date: -1, createdAt: -1 });
TransactionSchema.index({ type: 1, date: -1 });

export const Transaction: Model<ITransaction> = models.Transaction || model<ITransaction>("Transaction", TransactionSchema);
