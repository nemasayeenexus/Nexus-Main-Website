import { z } from "zod";
import {
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  type ServiceOption,
  type TimelineOption,
} from "@/lib/types";
import { MAX_ATTRIBUTION_VALUE_LENGTH } from "@/lib/utm";
import { validateEnquiryForm } from "@/lib/validation";
import {
  DEFAULT_COUNTRY_CODE,
  DEFAULT_ROUTE,
  DEFAULT_TIMEZONE,
} from "@/server/config/constants";
import {
  getDateRangeBounds,
  isValidDateInput,
  isValidTimeZone,
  type DateRangePreset,
} from "@/server/utils/timezone";

const OptionalStringInput = z
  .string()
  .nullish()
  .transform((v) => v ?? "");

const OptionalAttrString = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (v ? v.slice(0, MAX_ATTRIBUTION_VALUE_LENGTH) : undefined));

const OptionalMetaString = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (v ? v.slice(0, 256) : undefined));

const RawSignupSchema = z.object({
  fullName: OptionalStringInput,
  email: OptionalStringInput,
  phone: OptionalStringInput,
  company: OptionalStringInput,
  website: OptionalStringInput,
  service: OptionalStringInput,
  budget: OptionalStringInput,
  timeline: OptionalStringInput,
  notes: OptionalStringInput,
  contact_check: OptionalStringInput, // Honeypot field from EnquiryForm.tsx
  route: z
    .string()
    .trim()
    .nullish()
    .transform((v) => (v ? v.slice(0, 256) : DEFAULT_ROUTE)),
  countryCode: z
    .string()
    .trim()
    .nullish()
    .transform((v) => (v ? v.slice(0, 10) : undefined)),
  timezone: z
    .string()
    .trim()
    .nullish()
    .transform((v) => (v && isValidTimeZone(v) ? v : DEFAULT_TIMEZONE)),
  utm_source: OptionalAttrString,
  utm_medium: OptionalAttrString,
  utm_campaign: OptionalAttrString,
  utm_content: OptionalAttrString,
  utm_term: OptionalAttrString,
  platform: OptionalMetaString,
  gclid: OptionalMetaString,
  fbclid: OptionalMetaString,
  fbp: OptionalMetaString,
  fbc: OptionalMetaString,
  matchtype: OptionalMetaString,
  network: OptionalMetaString,
  device: OptionalMetaString,
  keyword: OptionalMetaString,
  placement: OptionalMetaString,
  campaignid: OptionalMetaString,
  adgroupid: OptionalMetaString,
});

export interface NormalizedSignupInput {
  honeypotTriggered: boolean;
  fullName: string;
  email: string;
  phone?: string;
  countryCode?: string;
  timezone: string;
  company?: string;
  website?: string;
  service: ServiceOption;
  budget?: string;
  timeline?: TimelineOption;
  notes: string;
  route: string;
  utm: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    platform?: string;
    gclid?: string;
    fbclid?: string;
    fbp?: string;
    fbc?: string;
    matchtype?: string;
    network?: string;
    device?: string;
    keyword?: string;
    placement?: string;
    campaignid?: string;
    adgroupid?: string;
  };
}

/**
 * Normalizes Indian numbers (+91 / 91 / 0 / 10-digit) to canonical 10 digits + "+91",
 * and preserves international E.164 numbers without falsely forcing "+91".
 */
export function normalizePhone(
  rawPhone: string,
  explicitCountryCode?: string
): { phone?: string; countryCode?: string } {
  const compact = rawPhone.trim().replace(/[\s().-]/g, "");
  if (!compact) {
    return {
      phone: undefined,
      countryCode: explicitCountryCode ?? DEFAULT_COUNTRY_CODE,
    };
  }
  if (/^\+91[6-9]\d{9}$/.test(compact)) {
    return { phone: compact.slice(3), countryCode: "+91" };
  }
  if (/^91[6-9]\d{9}$/.test(compact)) {
    return { phone: compact.slice(2), countryCode: "+91" };
  }
  if (/^0[6-9]\d{9}$/.test(compact)) {
    return { phone: compact.slice(1), countryCode: "+91" };
  }
  if (/^[6-9]\d{9}$/.test(compact)) {
    return { phone: compact, countryCode: "+91" };
  }
  // International E.164 (e.g. +14155552671): do not force "+91"
  return {
    phone: compact,
    countryCode: explicitCountryCode || undefined,
  };
}

export type SignupValidationResult =
  | { success: true; data: NormalizedSignupInput }
  | { success: false; message: string; errors: Record<string, string> };

export function validateSignupPayload(rawBody: unknown): SignupValidationResult {
  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return {
      success: false,
      message: "Request body must be a JSON object.",
      errors: { form: "Request body must be a JSON object." },
    };
  }

  const parsed = RawSignupSchema.safeParse(rawBody);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!errors[key]) errors[key] = issue.message;
    }
    return {
      success: false,
      message: "Check the highlighted fields and try again.",
      errors,
    };
  }

  const d = parsed.data;
  const utm = {
    utm_source: d.utm_source,
    utm_medium: d.utm_medium,
    utm_campaign: d.utm_campaign,
    utm_content: d.utm_content,
    utm_term: d.utm_term,
    platform: d.platform,
    gclid: d.gclid,
    fbclid: d.fbclid,
    fbp: d.fbp,
    fbc: d.fbc,
    matchtype: d.matchtype,
    network: d.network,
    device: d.device,
    keyword: d.keyword,
    placement: d.placement,
    campaignid: d.campaignid,
    adgroupid: d.adgroupid,
  };

  if (d.contact_check.trim().length > 0) {
    return {
      success: true,
      data: {
        honeypotTriggered: true,
        fullName: "",
        email: "",
        countryCode: d.countryCode ?? DEFAULT_COUNTRY_CODE,
        timezone: d.timezone,
        service: SERVICE_OPTIONS[0],
        notes: "",
        route: d.route,
        utm,
      },
    };
  }

  const frontendCheck = validateEnquiryForm({
    fullName: d.fullName,
    email: d.email,
    phone: d.phone,
    company: d.company,
    website: d.website,
    service: d.service,
    budget: d.budget,
    timeline: d.timeline,
    notes: d.notes,
  });

  if (!frontendCheck.valid) {
    return {
      success: false,
      message: "Check the highlighted fields and try again.",
      errors: frontendCheck.errors as Record<string, string>,
    };
  }

  const { trimmed } = frontendCheck;
  const { phone, countryCode } = normalizePhone(trimmed.phone, d.countryCode);

  return {
    success: true,
    data: {
      honeypotTriggered: false,
      fullName: trimmed.fullName,
      email: trimmed.email.toLowerCase(),
      phone,
      countryCode,
      timezone: d.timezone,
      company: trimmed.company || undefined,
      website: trimmed.website || undefined,
      service: trimmed.service as ServiceOption,
      budget: trimmed.budget || undefined,
      timeline: (trimmed.timeline || undefined) as TimelineOption | undefined,
      notes: trimmed.notes,
      route: d.route,
      utm,
    },
  };
}

export interface UserDetailsQueryInput {
  range: DateRangePreset;
  startDate?: string;
  endDate?: string;
  timezone: string;
  service?: ServiceOption;
  page: number;
  limit: number;
}

export const UserDetailsQuerySchema: z.ZodType<UserDetailsQueryInput> = z
  .object({
    range: z
      .enum(["today", "yesterday", "7days", "1month", "custom"])
      .default("today"),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    timezone: z
      .string()
      .trim()
      .default(DEFAULT_TIMEZONE)
      .refine((tz) => isValidTimeZone(tz), {
        message: "Invalid IANA timezone.",
      }),
    service: z.enum(SERVICE_OPTIONS).optional(),
    page: z
      .string()
      .regex(/^\d+$/, { message: "page must be a positive integer." })
      .default("1")
      .transform(Number)
      .refine((v) => v >= 1, { message: "page must be at least 1." }),
    limit: z
      .string()
      .regex(/^\d+$/, { message: "limit must be a positive integer." })
      .default("10")
      .transform(Number)
      .refine((v) => v >= 1 && v <= 100, {
        message: "limit must be between 1 and 100.",
      }),
  })
  .refine((d) => d.range !== "custom" || Boolean(d.startDate && d.endDate), {
    message: "startDate and endDate are required when range is 'custom'.",
    path: ["range"],
  })
  .refine((d) => !d.startDate || isValidDateInput(d.startDate), {
    message: "startDate must be YYYY-MM-DD.",
    path: ["startDate"],
  })
  .refine((d) => !d.endDate || isValidDateInput(d.endDate), {
    message: "endDate must be YYYY-MM-DD.",
    path: ["endDate"],
  })
  .refine(
    (d) => {
      if (
        d.range === "custom" &&
        d.startDate &&
        d.endDate &&
        isValidDateInput(d.startDate) &&
        isValidDateInput(d.endDate)
      ) {
        const { start, end } = getDateRangeBounds(
          "custom",
          d.startDate,
          d.endDate,
          d.timezone
        );
        return start.getTime() <= end.getTime();
      }
      return true;
    },
    {
      message: "startDate must be before or equal to endDate.",
      path: ["startDate"],
    }
  );
