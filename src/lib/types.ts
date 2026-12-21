export const SERVICE_OPTIONS = [
  "Performance Marketing",
  "Ad Creative & Content",
  "Video Production & Editing",
  "Full-funnel campaign",
  "Help me choose",
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export const TIMELINE_OPTIONS = [
  "Immediately",
  "Within 30 days",
  "Next quarter",
  "Just exploring options",
] as const;

export type TimelineOption = (typeof TIMELINE_OPTIONS)[number];

export interface EnquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  service: string;
  budget: string;
  timeline: string;
  notes: string;
}

export type EnquiryFieldName = keyof EnquiryFormValues;

export type EnquiryFieldErrors = Partial<Record<EnquiryFieldName, string>>;

export interface EnquiryValidationResult {
  valid: boolean;
  trimmed: EnquiryFormValues;
  errors: EnquiryFieldErrors;
  firstInvalidField?: EnquiryFieldName;
}

export type EnquirySubmissionErrorCode =
  | "VALIDATION_ERROR"
  | "IDENTITY_CONFLICT"
  | "SERVICE_UNAVAILABLE"
  | "UNAUTHORIZED"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "MALFORMED_RESPONSE"
  | "UNKNOWN_ERROR";

export interface EnquirySubmissionResult {
  mode: "live";
  ok: boolean;
  message: string;
  code?: EnquirySubmissionErrorCode;
  fieldErrors?: EnquiryFieldErrors;
  enquiryId?: string;
  userStatus?: "new" | "existing";
}
