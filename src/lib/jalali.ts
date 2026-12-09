import * as jalaali from "jalaali-js";

const ISO_DATE_PATTERN = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

/** Returns a new `Date` at 00:00:00 local time. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Parses a `Date` or date string into a local, midnight `Date`.
 *
 * `YYYY-MM-DD` strings are parsed manually so they never shift a day because of
 * the UTC interpretation performed by `new Date("YYYY-MM-DD")`.
 */
export function parseDate(value?: string | Date | null): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : startOfDay(value);
  }

  const input = String(value).trim();
  if (!input) return null;

  const match = ISO_DATE_PATTERN.exec(input);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    // Reject rolled-over dates such as 2024-02-31 instead of silently
    // accepting the next month.
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return startOfDay(date);
  }

  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime()) ? null : startOfDay(parsed);
}

/** Formats a local date as `YYYY-MM-DD`. */
export function formatIso(date: Date | null): string | null {
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Adds (or subtracts) a number of days without mutating the input. */
export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toJalali(date: Date) {
  return jalaali.toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function fromJalali(jy: number, jm: number, jd: number): Date {
  const g = jalaali.toGregorian(jy, jm, jd);
  return new Date(g.gy, g.gm - 1, g.gd);
}

export function jalaaliMonthLength(jy: number, jm: number): number {
  return jalaali.jalaaliMonthLength(jy, jm);
}

/** Formats a Jalali date as `YYYY/MM/DD` with Latin digits. */
export function formatJalali(date: Date): string {
  const { jy, jm, jd } = toJalali(date);
  const month = String(jm).padStart(2, "0");
  const day = String(jd).padStart(2, "0");
  return `${jy}/${month}/${day}`;
}
