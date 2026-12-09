import type { CalendarMode, DatePickerLabels, Locale } from "../types";

export const JALALI_MONTHS_FA = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const JALALI_MONTHS_EN = [
  "Farvardin",
  "Ordibehesht",
  "Khordad",
  "Tir",
  "Mordad",
  "Shahrivar",
  "Mehr",
  "Aban",
  "Azar",
  "Dey",
  "Bahman",
  "Esfand",
];

export const GREGORIAN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const WEEKDAYS: Record<Locale, string[]> = {
  // Indexed by `Date#getDay()`: Sunday … Saturday.
  fa: ["ی", "د", "س", "چ", "پ", "ج", "ش"],
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
};

export const FA_LABELS: DatePickerLabels = {
  persianTab: "شمسی (خورشیدی)",
  gregorianTab: "میلادی (Gregorian)",
  previousMonth: "ماه قبل",
  nextMonth: "ماه بعد",
  selectMonth: "انتخاب ماه:",
  selectYear: "انتخاب سال:",
  backToCalendar: "بازگشت به تقویم",
  today: "امروز",
  clear: "پاک کردن",
  clearDate: "پاک کردن تاریخ",
  placeholder: "انتخاب تاریخ...",
  calendarDialog: "تقویم انتخاب تاریخ",
  required: "الزامی",
  readOnly: "فقط خواندنی",
  gregorianEquivalent: "معادل میلادی",
  persianEquivalent: "معادل شمسی",
};

export const EN_LABELS: DatePickerLabels = {
  persianTab: "Persian",
  gregorianTab: "Gregorian",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  selectMonth: "Select month:",
  selectYear: "Select year:",
  backToCalendar: "Back to calendar",
  today: "Today",
  clear: "Clear",
  clearDate: "Clear date",
  placeholder: "Select a date...",
  calendarDialog: "Date picker calendar",
  required: "Required",
  readOnly: "Read-only",
  gregorianEquivalent: "Gregorian",
  persianEquivalent: "Persian",
};

export function getLabels(
  locale: Locale,
  overrides?: Partial<DatePickerLabels>,
): DatePickerLabels {
  return { ...(locale === "en" ? EN_LABELS : FA_LABELS), ...overrides };
}

export function getMonthNames(mode: CalendarMode, locale: Locale): string[] {
  if (mode === "gregorian") return GREGORIAN_MONTHS;
  return locale === "en" ? JALALI_MONTHS_EN : JALALI_MONTHS_FA;
}

/** Converts Latin digits to Persian digits when the locale is `fa`. */
export function localizeDigits(value: string | number, locale: Locale): string {
  const text = String(value);
  if (locale === "en") return text;
  return text.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}
