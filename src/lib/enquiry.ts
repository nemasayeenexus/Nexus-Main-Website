import type {
  EnquiryFieldErrors,
  EnquiryFieldName,
  EnquiryFormValues,
  EnquirySubmissionErrorCode,
  EnquirySubmissionResult,
} from "./types";
import { FIELD_ORDER } from "./validation";

export const ENQUIRY_API_ENDPOINT = "/api/signup";
export const ENQUIRY_TIMEOUT_MS = 12_000;

const KNOWN_FIELD_NAMES = new Set<string>(FIELD_ORDER);

interface SignupRequestPayload {
  fullName: string;
  email: string;
  service: string;
  notes: string;
  phone?: string;
  company?: string;
  website?: string;
  budget?: string;
  timeline?: string;
  route: string;
  timezone?: string;
}

function getBrowserContext(): { route: string; timezone?: string } {
  const route =
    typeof window !== "undefined" && window.location.pathname
      ? window.location.pathname.slice(0, 256)
      : "/";

  let timezone: string | undefined;
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (typeof resolved === "string" && resolved.trim().length > 0) {
      timezone = resolved.trim();
    }
  } catch {
    timezone = undefined;
  }

  return timezone ? { route, timezone } : { route };
}

export function buildSignupPayload(
  validatedValues: EnquiryFormValues
): SignupRequestPayload {
  const context = getBrowserContext();

  const payload: SignupRequestPayload = {
    fullName: validatedValues.fullName,
    email: validatedValues.email,
    service: validatedValues.service,
    notes: validatedValues.notes,
    route: context.route,
  };

  if (validatedValues.phone) payload.phone = validatedValues.phone;
  if (validatedValues.company) payload.company = validatedValues.company;
  if (validatedValues.website) payload.website = validatedValues.website;
  if (validatedValues.budget) payload.budget = validatedValues.budget;
  if (validatedValues.timeline) payload.timeline = validatedValues.timeline;
  if (context.timezone) payload.timezone = context.timezone;

  return payload;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractFieldErrors(rawErrors: unknown): EnquiryFieldErrors | undefined {
  if (!isPlainObject(rawErrors)) return undefined;

  const mapped: EnquiryFieldErrors = {};
  let hasAny = false;

  for (const [key, value] of Object.entries(rawErrors)) {
    if (
      KNOWN_FIELD_NAMES.has(key) &&
      typeof value === "string" &&
      value.trim().length > 0
    ) {
      mapped[key as EnquiryFieldName] = value.trim().slice(0, 240);
      hasAny = true;
    }
  }

  return hasAny ? mapped : undefined;
}

function mapErrorCode(
  status: number,
  rawCode: unknown
): EnquirySubmissionErrorCode {
  if (rawCode === "VALIDATION_ERROR" || status === 400 || status === 422) {
    return "VALIDATION_ERROR";
  }
  if (rawCode === "IDENTITY_CONFLICT" || status === 409) {
    return "IDENTITY_CONFLICT";
  }
  if (rawCode === "SERVICE_UNAVAILABLE" || status === 503) {
    return "SERVICE_UNAVAILABLE";
  }
  if (rawCode === "UNAUTHORIZED" || status === 401) {
    return "UNAUTHORIZED";
  }
  return "UNKNOWN_ERROR";
}

function safeErrorMessage(code: EnquirySubmissionErrorCode): string {
  switch (code) {
    case "VALIDATION_ERROR":
      return "Check the highlighted fields and try again.";
    case "IDENTITY_CONFLICT":
      return "Email address and phone number are already associated with different profiles. Please check your details and try again.";
    case "SERVICE_UNAVAILABLE":
      return "Enquiry service is temporarily unavailable. Your details are still here—please try again shortly.";
    case "UNAUTHORIZED":
      return "We couldn't submit your request right now. Please try again shortly.";
    case "TIMEOUT":
      return "The request timed out. Your details are still here—please try again.";
    case "NETWORK_ERROR":
      return "Unable to reach the server. Please check your connection and try again.";
    case "MALFORMED_RESPONSE":
      return "We couldn't confirm your request. Please try again shortly.";
    default:
      return "Something went wrong while sending your enquiry. Please try again shortly.";
  }
}

/**
 * Isolated enquiry submission adapter for Nexus DigiPro.
 *
 * Calls the same-origin Next.js route `POST /api/signup` with only validated,
 * contract-supported fields. UTM attribution remains disabled until Nexus DigiPro
 * confirms its allowlist, and no admin credentials are ever sent from the browser.
 */
export async function submitEnquiry(
  validatedValues: EnquiryFormValues
): Promise<EnquirySubmissionResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ENQUIRY_TIMEOUT_MS);

  try {
    const response = await fetch(ENQUIRY_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(buildSignupPayload(validatedValues)),
      signal: controller.signal,
    });

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      return {
        mode: "live",
        ok: false,
        code: "MALFORMED_RESPONSE",
        message: safeErrorMessage("MALFORMED_RESPONSE"),
      };
    }

    if (!isPlainObject(body)) {
      return {
        mode: "live",
        ok: false,
        code: "MALFORMED_RESPONSE",
        message: safeErrorMessage("MALFORMED_RESPONSE"),
      };
    }

    if (response.ok && body.success === true) {
      const data = isPlainObject(body.data) ? body.data : null;
      const enquiryId =
        data && typeof data.enquiryId === "string" && data.enquiryId.trim().length > 0
          ? data.enquiryId
          : undefined;
      const userStatus =
        data && (data.userStatus === "new" || data.userStatus === "existing")
          ? data.userStatus
          : undefined;

      if (!data || data.ignored !== false || !enquiryId) {
        return {
          mode: "live",
          ok: false,
          code: "MALFORMED_RESPONSE",
          message: safeErrorMessage("MALFORMED_RESPONSE"),
        };
      }

      const message =
        typeof body.message === "string" && body.message.trim().length > 0
          ? body.message.trim()
          : "Your strategy call request has been received.";

      return {
        mode: "live",
        ok: true,
        message,
        enquiryId,
        userStatus,
      };
    }

    const code = mapErrorCode(response.status, body.code);
    const fieldErrors =
      code === "VALIDATION_ERROR" ? extractFieldErrors(body.errors) : undefined;

    return {
      mode: "live",
      ok: false,
      code,
      fieldErrors,
      message: safeErrorMessage(code),
    };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        mode: "live",
        ok: false,
        code: "TIMEOUT",
        message: safeErrorMessage("TIMEOUT"),
      };
    }
    if (error instanceof Error && error.name === "AbortError") {
      return {
        mode: "live",
        ok: false,
        code: "TIMEOUT",
        message: safeErrorMessage("TIMEOUT"),
      };
    }

    return {
      mode: "live",
      ok: false,
      code: "NETWORK_ERROR",
      message: safeErrorMessage("NETWORK_ERROR"),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
