import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IPasswordReset {
  userId: Types.ObjectId;
  /** SHA-256 of the emailed token – the raw token is never stored. */
  tokenHash: string;
  expiresAt: Date;
}

const PasswordResetSchema = new Schema<IPasswordReset>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
// MongoDB removes expired documents automatically.
PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordReset: Model<IPasswordReset> = models.PasswordReset || model<IPasswordReset>("PasswordReset", PasswordResetSchema);
