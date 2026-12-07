import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const amount = z.number().finite().min(0).max(1_000_000_000);

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  group: z.enum(["daily", "monthly"]).default("daily"),
  category: z.string().trim().min(1, "Required").max(80),
  amount: amount.refine((n) => n > 0, "Must be greater than 0"),
  date,
  note: z.string().trim().max(300).optional().default(""),
});

export const planSchema = z.object({
  type: z.enum(["income", "expense"]),
  name: z.string().trim().min(1).max(80),
  amount,
  frequency: z.enum(["daily", "weekly", "monthly"]),
  daysPerWeek: z.number().int().min(1).max(7).default(7),
  active: z.boolean().default(true),
});

export const goalSchema = z.object({
  name: z.string().trim().min(1).max(80),
  account: z.string().trim().max(60).default("Bank account"),
  targetAmount: amount.refine((n) => n > 0, "Must be greater than 0"),
  targetDate: date.optional().or(z.literal("")).transform((v) => v || undefined),
  planAmount: amount.default(0),
  planFrequency: z.enum(["daily", "weekly", "monthly"]).default("daily"),
  color: z.string().default("emerald"),
});

export const depositSchema = z.object({
  amount: amount.refine((n) => n > 0, "Must be greater than 0"),
  date,
  note: z.string().trim().max(200).optional().default(""),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  password: z.string().min(8, "Use at least 8 characters").max(200),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const newPassword = z.string().min(8, "Use at least 8 characters").max(200);
export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email") });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password: newPassword });
