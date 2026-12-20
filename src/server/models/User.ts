import mongoose, { Schema, type Document, type Model } from "mongoose";
import { FIELD_LIMITS } from "@/lib/validation";
import {
  DEFAULT_TIMEZONE,
  USER_STATUSES,
  type UserStatus,
} from "@/server/config/constants";

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone?: string;
  countryCode?: string;
  timezone: string;
  company?: string;
  website?: string;
  submissionCount: number;
  lastSubmittedAt: Date;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: FIELD_LIMITS.fullName,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: FIELD_LIMITS.email,
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.phone,
    },
    countryCode: {
      type: String,
      required: false,
      trim: true,
    },
    timezone: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_TIMEZONE,
    },
    company: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.company,
    },
    website: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.website,
    },
    submissionCount: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    lastSubmittedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "ACTIVE",
    },
  },
  {
    timestamps: true,
    autoIndex: process.env.NODE_ENV !== "production",
  }
);

// Partial unique index: enforces uniqueness only when phone is a non-empty string.
// Prevents E11000 duplicate-null errors when multiple users omit the optional phone field.
UserSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: { phone: { $type: "string", $gt: "" } },
  }
);
UserSchema.index({ createdAt: -1 });
UserSchema.index({ lastSubmittedAt: -1 });

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
