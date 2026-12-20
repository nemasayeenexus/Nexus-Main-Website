import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  type ServiceOption,
  type TimelineOption,
} from "@/lib/types";
import { FIELD_LIMITS } from "@/lib/validation";

export interface IEnquiry extends Document {
  userId: mongoose.Types.ObjectId;
  utmCampaignId: mongoose.Types.ObjectId;
  service: ServiceOption;
  budget?: string;
  timeline?: TimelineOption;
  notes: string;
  companySnapshot?: string;
  websiteSnapshot?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
      index: true,
    },
    utmCampaignId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "UtmCampaign",
      unique: true,
    },
    service: {
      type: String,
      required: true,
      enum: SERVICE_OPTIONS,
    },
    budget: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.budget,
    },
    timeline: {
      type: String,
      required: false,
      enum: TIMELINE_OPTIONS,
    },
    notes: {
      type: String,
      required: true,
      trim: true,
      maxlength: FIELD_LIMITS.notes,
    },
    companySnapshot: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.company,
    },
    websiteSnapshot: {
      type: String,
      required: false,
      trim: true,
      maxlength: FIELD_LIMITS.website,
    },
  },
  {
    timestamps: true,
    autoIndex: process.env.NODE_ENV !== "production",
  }
);

EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ userId: 1, createdAt: -1 });
EnquirySchema.index({ service: 1, createdAt: -1 });

const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry ||
  mongoose.model<IEnquiry>("Enquiry", EnquirySchema, "enquiries");

export default Enquiry;
