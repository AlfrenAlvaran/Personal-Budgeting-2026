import { Schema, model, models, type Model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  /** Empty for accounts created with Google only. */
  passwordHash?: string;
  googleId?: string;
  avatar?: string;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200 },
    passwordHash: { type: String },
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);

export const User: Model<IUser> = models.User || model<IUser>("User", UserSchema);
