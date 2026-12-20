import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { DEFAULT_TIMEZONE } from "@/server/config/constants";

export type DateRangePreset = "today" | "yesterday" | "7days" | "1month" | "custom";

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidTimeZone(timezone: string): boolean {
  if (!timezone || !timezone.trim()) {
    return false;
  }
  try {
    Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function isValidDateInput(input: string): boolean {
  const match = DATE_ONLY_REGEX.exec(input.trim());
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function shiftCalendarDate(ymd: string, deltaDays: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function zonedDayStartUtc(ymd: string, timezone: string): Date {
  return fromZonedTime(`${ymd} 00:00:00.000`, timezone);
}

function zonedDayEndUtc(ymd: string, timezone: string): Date {
  return fromZonedTime(`${ymd} 23:59:59.999`, timezone);
}

/**
 * Converts a preset or custom YYYY-MM-DD range into exact UTC Date bounds
 * using calendar-safe wall-clock calculations in the target IANA timezone.
 */
export function getDateRangeBounds(
  range: DateRangePreset,
  customStartDate?: string,
  customEndDate?: string,
  timezone: string = DEFAULT_TIMEZONE,
  now: Date = new Date()
): { start: Date; end: Date } {
  if (range === "custom" && customStartDate && customEndDate) {
    return {
      start: zonedDayStartUtc(customStartDate.trim(), timezone),
      end: zonedDayEndUtc(customEndDate.trim(), timezone),
    };
  }

  const todayYmd = formatInTimeZone(now, timezone, "yyyy-MM-dd");

  if (range === "yesterday") {
    const yesterdayYmd = shiftCalendarDate(todayYmd, -1);
    return {
      start: zonedDayStartUtc(yesterdayYmd, timezone),
      end: zonedDayEndUtc(yesterdayYmd, timezone),
    };
  }

  if (range === "7days") {
    const sevenDaysAgoYmd = shiftCalendarDate(todayYmd, -6);
    return {
      start: zonedDayStartUtc(sevenDaysAgoYmd, timezone),
      end: zonedDayEndUtc(todayYmd, timezone),
    };
  }

  if (range === "1month") {
    const oneMonthAgoYmd = shiftCalendarDate(todayYmd, -29);
    return {
      start: zonedDayStartUtc(oneMonthAgoYmd, timezone),
      end: zonedDayEndUtc(todayYmd, timezone),
    };
  }

  return {
    start: zonedDayStartUtc(todayYmd, timezone),
    end: zonedDayEndUtc(todayYmd, timezone),
  };
}
