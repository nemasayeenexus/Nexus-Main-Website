import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "fullName",
      "email",
      "phone",
      "notes",
      "clientIp",
      "authorization",
      "apiKey",
      "*.fullName",
      "*.email",
      "*.phone",
      "*.notes",
      "*.clientIp",
      "*.authorization",
      "*.apiKey",
    ],
    censor: "[REDACTED]",
  },
});
