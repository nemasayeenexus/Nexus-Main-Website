import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { logger } from "@/server/utils/logger";

/**
 * Validates admin requests for PII-returning endpoints using a constant-time
 * secret comparison. Fails closed in production if ADMIN_API_KEY is unset.
 */
export function isAuthorizedAdminRequest(req: NextRequest): boolean {
  const expected = process.env.ADMIN_API_KEY?.trim();
  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      return false;
    }
    logger.warn(
      "ADMIN_API_KEY is not configured; allowing GET /api/user-details in non-production mode."
    );
    return true;
  }

  const bearer = req.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();
  const apiKey = req.headers.get("x-api-key")?.trim();
  const provided = bearer || apiKey;
  if (!provided) {
    return false;
  }

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
