import {
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  type EnquiryFieldErrors,
  type EnquiryFieldName,
  type EnquiryFormValues,
  type EnquiryValidationResult,
} from "./types";

export const FIELD_LIMITS = {
  fullName: 100,
  email: 254,
  phone: 24,
  company: 120,
  website: 300,
  budget: 80,
  notes: 2000,
} as const;

export const FIELD_ORDER: readonly EnquiryFieldName[] = [
  "fullName",
  "email",
  "phone",
  "company",
  "website",
  "service",
  "budget",
  "timeline",
  "notes",
] as const;

const REQUIRED_MESSAGES: Partial<Record<EnquiryFieldName, string>> = {
  fullName: "Enter your name.",
  email: "Enter your email address.",
  service: "Choose a service.",
  notes: "Tell us what you want your campaign to achieve.",
};

const VALID_SERVICES = new Set<string>(SERVICE_OPTIONS);
const VALID_TIMELINES = new Set<string>(TIMELINE_OPTIONS);

export function validateField(name: EnquiryFieldName, rawValue: string): string {
  const value = rawValue.trim();

  if (!value) {
    return REQUIRED_MESSAGES[name] ?? "";
  }

  switch (name) {
    case "fullName": {
      if (value.length > FIELD_LIMITS.fullName) {
        return `Name must be ${FIELD_LIMITS.fullName} characters or fewer.`;
      }
      if (!/\p{L}/u.test(value)) {
        return "Enter a name that includes letters.";
      }
      return "";
    }

    case "email": {
      if (value.length > FIELD_LIMITS.email) {
        return `Email must be ${FIELD_LIMITS.email} characters or fewer.`;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Enter a valid email address.";
      }
      return "";
    }

    case "phone": {
      if (value.length > FIELD_LIMITS.phone) {
        return `Phone number must be ${FIELD_LIMITS.phone} characters or fewer.`;
      }
      const normalized = value.replace(/[\s().-]/g, "");
      const isValid = normalized.startsWith("+91")
        ? /^\+91[6-9]\d{9}$/.test(normalized)
        : /^(?:[6-9]\d{9}|\+(?!91)[1-9]\d{7,14})$/.test(normalized);
      if (!isValid) {
        return "Enter a valid Indian mobile number or an international number with its country code.";
      }
      return "";
    }

    case "company": {
      if (value.length > FIELD_LIMITS.company) {
        return `Company name must be ${FIELD_LIMITS.company} characters or fewer.`;
      }
      return "";
    }

    case "website": {
      if (value.length > FIELD_LIMITS.website) {
        return `Website URL must be ${FIELD_LIMITS.website} characters or fewer.`;
      }
      try {
        const url = new URL(value);
        if (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname.includes(".")
        ) {
          return "Enter a website URL starting with https:// or http://.";
        }
      } catch {
        return "Enter a website URL starting with https:// or http://.";
      }
      return "";
    }

    case "service": {
      if (!VALID_SERVICES.has(value)) {
        return "Choose a service.";
      }
      return "";
    }

    case "budget": {
      if (value.length > FIELD_LIMITS.budget) {
        return `Monthly campaign budget must be ${FIELD_LIMITS.budget} characters or fewer.`;
      }
      return "";
    }

    case "timeline": {
      if (!VALID_TIMELINES.has(value)) {
        return "Select a valid target timeline.";
      }
      return "";
    }

    case "notes": {
      if (value.length > FIELD_LIMITS.notes) {
        return `Project goals & campaign notes must be ${FIELD_LIMITS.notes} characters or fewer.`;
      }
      return "";
    }

    default:
      return "";
  }
}

export function validateEnquiryForm(
  values: EnquiryFormValues
): EnquiryValidationResult {
  const trimmed: EnquiryFormValues = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    company: values.company.trim(),
    website: values.website.trim(),
    service: values.service.trim(),
    budget: values.budget.trim(),
    timeline: values.timeline.trim(),
    notes: values.notes.trim(),
  };

  const errors: EnquiryFieldErrors = {};
  let firstInvalidField: EnquiryFieldName | undefined;

  for (const fieldName of FIELD_ORDER) {
    const error = validateField(fieldName, trimmed[fieldName]);
    if (error) {
      errors[fieldName] = error;
      if (!firstInvalidField) {
        firstInvalidField = fieldName;
      }
    }
  }

  return {
    valid: !firstInvalidField,
    trimmed,
    errors,
    firstInvalidField,
  };
}
