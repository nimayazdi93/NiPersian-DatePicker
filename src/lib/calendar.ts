import type { CalendarMode, Locale, WeekStartsOn } from "../types";
import {
  addDays,
  fromJalali,
  jalaaliMonthLength,
  startOfDay,
  toJalali,
} from "./jalali";
import { WEEKDAYS } from "./labels";

export interface CalendarDay {
  date: Date;
  inCurrentMonth: boolean;
  dayNumber: number;
}

export function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date | null, b: Date | null, mode: CalendarMode): boolean {
  if (!a || !b) return false;
  if (mode === "gregorian") {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  }
  const ja = toJalali(a);
  const jb = toJalali(b);
  return ja.jy === jb.jy && ja.jm === jb.jm;
}

/** First day of the month containing `date`. */
export function startOfMonth(date: Date, mode: CalendarMode): Date {
  if (mode === "gregorian") {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }
  const { jy, jm } = toJalali(date);
  return fromJalali(jy, jm, 1);
}

export function getMonthLength(date: Date, mode: CalendarMode): number {
  if (mode === "gregorian") {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }
  const { jy, jm } = toJalali(date);
  return jalaaliMonthLength(jy, jm);
}

/** Shifts the view anchor by whole months, landing on the first of the month. */
export function shiftMonth(viewDate: Date, delta: number, mode: CalendarMode): Date {
  if (mode === "gregorian") {
    return new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
  }
  const { jy, jm } = toJalali(viewDate);
  const total = jy * 12 + (jm - 1) + delta;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return fromJalali(year, month, 1);
}

/** Shifts by whole months while keeping the day of month (clamped). */
export function shiftMonthClamped(date: Date, delta: number, mode: CalendarMode): Date {
  if (mode === "gregorian") {
    const total = date.getFullYear() * 12 + date.getMonth() + delta;
    const year = Math.floor(total / 12);
    const month = total % 12;
    const maxDay = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(date.getDate(), maxDay));
  }
  const { jy, jm, jd } = toJalali(date);
  const total = jy * 12 + (jm - 1) + delta;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  const maxDay = jalaaliMonthLength(year, month);
  return fromJalali(year, month, Math.min(jd, maxDay));
}

export function getWeekdayLabels(locale: Locale, weekStartsOn: WeekStartsOn): string[] {
  return Array.from({ length: 7 }, (_, index) => WEEKDAYS[locale][(weekStartsOn + index) % 7]);
}

/** Builds the day grid (including leading/trailing days) for the view date. */
export function buildMonthGrid(
  viewDate: Date,
  mode: CalendarMode,
  weekStartsOn: WeekStartsOn,
): CalendarDay[] {
  const firstDay = startOfMonth(viewDate, mode);
  const daysInMonth = getMonthLength(firstDay, mode);
  const leading = (firstDay.getDay() - weekStartsOn + 7) % 7;
  const days: CalendarDay[] = [];

  const toDayNumber = (date: Date) =>
    mode === "gregorian" ? date.getDate() : toJalali(date).jd;

  for (let index = leading; index > 0; index -= 1) {
    const date = addDays(firstDay, -index);
    days.push({ date, inCurrentMonth: false, dayNumber: toDayNumber(date) });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({ date: addDays(firstDay, day - 1), inCurrentMonth: true, dayNumber: day });
  }

  while (days.length % 7 !== 0) {
    const date = addDays(days[days.length - 1].date, 1);
    days.push({ date, inCurrentMonth: false, dayNumber: toDayNumber(date) });
  }

  return days;
}

/** Descending list of years for the quick-jump panel. */
export function getYearRange(
  viewDate: Date,
  mode: CalendarMode,
  minDate?: Date | null,
  maxDate?: Date | null,
  span = 50,
): number[] {
  const toYear = (date: Date) =>
    mode === "persian" ? toJalali(date).jy : date.getFullYear();

  const currentYear = toYear(viewDate);
  let minYear = minDate ? toYear(minDate) : currentYear - span;
  let maxYear = maxDate ? toYear(maxDate) : currentYear + span;

  minYear = Math.min(minYear, currentYear);
  maxYear = Math.max(maxYear, currentYear);

  if (maxYear - minYear > 300) {
    minYear = currentYear - span;
    maxYear = currentYear + span;
  }

  const years: number[] = [];
  for (let year = maxYear; year >= minYear; year -= 1) {
    years.push(year);
  }
  return years;
}

export function isWeekend(date: Date, mode: CalendarMode): boolean {
  const day = date.getDay();
  return mode === "persian" ? day === 5 : day === 0;
}

/** Start/end of the week containing `date`, for the given first day. */
export function getWeekBounds(
  date: Date,
  weekStartsOn: WeekStartsOn,
): { start: Date; end: Date } {
  const offset = (date.getDay() - weekStartsOn + 7) % 7;
  const start = startOfDay(addDays(date, -offset));
  return { start, end: addDays(start, 6) };
}
