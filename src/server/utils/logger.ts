import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: [
      "email",
      "phone",
      "notes",
      "clientIp",
      "*.email",
      "*.phone",
      "*.notes",
      "*.clientIp",
    ],
    censor: "[REDACTED]",
  },
});
