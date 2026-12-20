import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { ERROR_CODES, HTTP_STATUS } from "@/server/config/constants";
import connectToDatabase from "@/server/config/db";
import { IdentityConflictError } from "@/server/repositories/enquiry.repository";
import type { EnquiryService } from "@/server/services/enquiry.service";
import { isAuthorizedAdminRequest } from "@/server/utils/auth";
import { logger } from "@/server/utils/logger";
import { sendError, sendSuccess } from "@/server/utils/response";
import {
  UserDetailsQuerySchema,
  validateSignupPayload,
} from "@/server/validators/enquiry.validator";

function extractClientIp(req: NextRequest): string | undefined {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0]?.trim();
    if (firstHop) {
      return firstHop.slice(0, 64);
    }
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp ? realIp.slice(0, 64) : undefined;
}

function isDatabaseConfigurationOrConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.message.includes("MONGODB_URI")) {
    return true;
  }
  return (
    error.name === "MongooseServerSelectionError" ||
    error.name === "MongoNetworkError" ||
    error.name === "MongoServerSelectionError"
  );
}

export class EnquiryController {
  constructor(private readonly service: EnquiryService) {}

  async submitEnquiry(req: NextRequest) {
    try {
      const body: unknown = await req.json();
      const validation = validateSignupPayload(body);

      if (!validation.success) {
        logger.warn({ errors: validation.errors }, "Signup validation failed");
        return sendError(
          validation.message,
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
          validation.errors
        );
      }

      if (validation.data.honeypotTriggered) {
        return sendSuccess(
          { accepted: true },
          "Your strategy call request has been received.",
          HTTP_STATUS.OK
        );
      }

      await connectToDatabase();

      const clientIp = extractClientIp(req);
      const userAgent =
        req.headers.get("user-agent")?.trim().slice(0, 512) || undefined;

      const result = await this.service.submitEnquiry(
        validation.data,
        clientIp,
        userAgent
      );
      const status =
        result.userStatus === "new" ? HTTP_STATUS.CREATED : HTTP_STATUS.OK;

      return sendSuccess(
        result,
        "Your strategy call request has been received.",
        status
      );
    } catch (error: unknown) {
      if (error instanceof SyntaxError) {
        logger.warn("Malformed JSON payload in signup request");
        return sendError(
          "Invalid JSON request payload.",
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (error instanceof IdentityConflictError) {
        logger.warn({ err: error.message }, "Identity conflict during signup");
        return sendError(
          error.message,
          ERROR_CODES.IDENTITY_CONFLICT,
          HTTP_STATUS.CONFLICT
        );
      }

      if (error instanceof mongoose.Error.ValidationError) {
        logger.warn({ err: error.message }, "Mongoose validation error");
        return sendError(
          "Some submitted fields are invalid.",
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (isDatabaseConfigurationOrConnectionError(error)) {
        logger.error({ err: error }, "Database unavailable during signup");
        return sendError(
          "Enquiry storage service is temporarily unavailable. Please try again shortly.",
          ERROR_CODES.SERVICE_UNAVAILABLE,
          HTTP_STATUS.SERVICE_UNAVAILABLE
        );
      }

      logger.error({ err: error }, "Unexpected error during signup");
      return sendError(
        "Oops! Something went wrong on our end. Please try again later.",
        ERROR_CODES.UNKNOWN_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getUserDetails(req: NextRequest) {
    try {
      if (!isAuthorizedAdminRequest(req)) {
        return sendError(
          "Unauthorized.",
          ERROR_CODES.UNAUTHORIZED,
          HTTP_STATUS.UNAUTHORIZED
        );
      }

      const query = Object.fromEntries(req.nextUrl.searchParams.entries());
      const validation = UserDetailsQuerySchema.safeParse(query);

      if (!validation.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of validation.error.issues) {
          const key = issue.path.join(".") || "query";
          if (!fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        }
        logger.warn({ errors: fieldErrors }, "User details query validation failed");
        return sendError(
          "Please check the query parameters and try again.",
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
          fieldErrors
        );
      }

      await connectToDatabase();

      const result = await this.service.getUserDetails(validation.data);
      return sendSuccess(result, "Enquiry details loaded successfully.");
    } catch (error: unknown) {
      if (isDatabaseConfigurationOrConnectionError(error)) {
        logger.error({ err: error }, "Database unavailable while fetching user details");
        return sendError(
          "Enquiry storage service is temporarily unavailable. Please try again shortly.",
          ERROR_CODES.SERVICE_UNAVAILABLE,
          HTTP_STATUS.SERVICE_UNAVAILABLE
        );
      }

      logger.error({ err: error }, "Unexpected error while fetching user details");
      return sendError(
        "Oops! Something went wrong while loading enquiry details.",
        ERROR_CODES.UNKNOWN_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR
      );
    }
  }
}
