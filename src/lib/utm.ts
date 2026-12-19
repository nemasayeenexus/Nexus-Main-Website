/**
 * Nexus DigiPro attribution helper.
 *
 * Client-side live capture is intentionally disabled until Nexus DigiPro
 * confirms the exact allowlisted UTM/click-ID parameters and backend contract.
 *
 * Pending client confirmation before enabling:
 * 1. Approved allowlist of URL parameters (e.g., utm_source, utm_medium,
 *    utm_campaign, utm_content, utm_term, gclid, fbclid).
 * 2. Backend API endpoint and exact optional attribution field mapping.
 * 3. Multi-touch / returning-lead persistence behaviour on the backend.
 */

export const STORAGE_KEY = "nexus_digipro_attribution_v1";
export const MAX_ATTRIBUTION_VALUE_LENGTH = 200;

/**
 * Keep disabled until client approval of the allowlist and submission contract.
 */
export const ATTRIBUTION_ENABLED = false;

/**
 * Populate only with explicitly client-approved tracking parameters.
 */
export const APPROVED_ATTRIBUTION_ALLOWLIST: readonly string[] = [] as const;

export type AttributionRecord = Record<string, string>;

function sanitizeAttribution(input: Record<string, unknown>): AttributionRecord {
  if (!ATTRIBUTION_ENABLED || APPROVED_ATTRIBUTION_ALLOWLIST.length === 0) {
    return {};
  }

  const sanitized: AttributionRecord = {};
  for (const key of APPROVED_ATTRIBUTION_ALLOWLIST) {
    const raw = input[key];
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if (trimmed.length > 0) {
        sanitized[key] = trimmed.slice(0, MAX_ATTRIBUTION_VALUE_LENGTH);
      }
    }
  }
  return sanitized;
}

export function getAttributionFromQuery(queryString?: string): AttributionRecord {
  if (!ATTRIBUTION_ENABLED || APPROVED_ATTRIBUTION_ALLOWLIST.length === 0) {
    return {};
  }

  const query =
    typeof queryString === "string"
      ? queryString
      : typeof window !== "undefined"
        ? window.location.search
        : "";

  if (!query) return {};

  try {
    const params = new URLSearchParams(query);
    const raw: Record<string, unknown> = {};
    for (const key of APPROVED_ATTRIBUTION_ALLOWLIST) {
      const value = params.get(key);
      if (value !== null) {
        raw[key] = value;
      }
    }
    return sanitizeAttribution(raw);
  } catch {
    return {};
  }
}

export function clearAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
}

export function getStoredAttribution(): AttributionRecord {
  if (!ATTRIBUTION_ENABLED || typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      clearAttribution();
      return {};
    }

    return sanitizeAttribution(parsed as Record<string, unknown>);
  } catch {
    clearAttribution();
    return {};
  }
}

export function saveAttribution(data: AttributionRecord): void {
  if (!ATTRIBUTION_ENABLED || typeof window === "undefined") {
    return;
  }

  const sanitized = sanitizeAttribution(data);
  if (Object.keys(sanitized).length === 0) return;

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Fail safely when storage is unavailable or quota is exceeded.
  }
}

export function captureAndPersistAttribution(): void {
  if (!ATTRIBUTION_ENABLED) return;

  const live = getAttributionFromQuery();
  if (Object.keys(live).length > 0) {
    saveAttribution(live);
  }
}

export function getAttributionWithFallback(queryString?: string): AttributionRecord {
  if (!ATTRIBUTION_ENABLED) return {};

  const live = getAttributionFromQuery(queryString);
  if (Object.keys(live).length > 0) {
    return live;
  }
  return getStoredAttribution();
}

export function clearAttributionIfMatching(submittedSnapshot: AttributionRecord): void {
  if (!ATTRIBUTION_ENABLED) return;

  const current = getStoredAttribution();
  const keysA = Object.keys(submittedSnapshot).sort();
  const keysB = Object.keys(current).sort();
  if (
    keysA.length === keysB.length &&
    keysA.every((key, i) => key === keysB[i] && submittedSnapshot[key] === current[key])
  ) {
    clearAttribution();
  }
}
