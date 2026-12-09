import type { CSSProperties } from "react";

export type CalendarMode = "persian" | "gregorian";
export type Locale = "fa" | "en";
export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type OutputFormat = "iso" | "jalali";
export type PopoverPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface DatePickerLabels {
  /** Persian calendar tab label. */
  persianTab: string;
  /** Gregorian calendar tab label. */
  gregorianTab: string;
  /** Tooltip / aria label for the previous month button. */
  previousMonth: string;
  /** Tooltip / aria label for the next month button. */
  nextMonth: string;
  /** Quick jump section heading for months. */
  selectMonth: string;
  /** Quick jump section heading for years. */
  selectYear: string;
  /** Quick jump button to return to the day grid. */
  backToCalendar: string;
  /** Today shortcut button. */
  today: string;
  /** Clear button inside the calendar footer. */
  clear: string;
  /** Tooltip / aria label for the clear button on the trigger. */
  clearDate: string;
  /** Placeholder shown when no date is selected. */
  placeholder: string;
  /** Accessible name for the calendar dialog. */
  calendarDialog: string;
  /** Screen-reader hint for fields marked as required. */
  required: string;
  /** Screen-reader hint for read-only fields. */
  readOnly: string;
  /** Prefix for the alternate Gregorian date preview. */
  gregorianEquivalent: string;
  /** Prefix for the alternate Persian date preview. */
  persianEquivalent: string;
}

export interface PersianDatePickerProps {
  /** Controlled value. Accepts a `Date` or an ISO `YYYY-MM-DD` string. */
  value?: string | Date | null;
  /** Initial value for uncontrolled usage. */
  defaultValue?: string | Date | null;
  /**
   * Called when a date is selected or cleared.
   * The second argument is the selected `Date` (or `null`).
   */
  onChange?: (value: string | null, date: Date | null) => void;

  /** Controlled calendar mode. */
  mode?: CalendarMode;
  /** Initial calendar mode. Defaults to `"persian"`. */
  defaultMode?: CalendarMode;
  /** Called when the user switches between calendars. */
  onModeChange?: (mode: CalendarMode) => void;
  /** Show the Persian/Gregorian switcher. Defaults to `true`. */
  allowModeSwitch?: boolean;

  /** Label rendered above the trigger. */
  label?: string;
  /** Placeholder text. Defaults to the locale label. */
  placeholder?: string;
  /** Error message; also applies the error styles. */
  error?: string;
  disabled?: boolean;
  /** Keeps the value visible but prevents selecting a new date. */
  readOnly?: boolean;
  required?: boolean;

  /** Earliest selectable date. */
  minDate?: Date | string;
  /** Latest selectable date. */
  maxDate?: Date | string;
  /** Dates that cannot be selected. */
  disabledDates?: Array<Date | string> | ((date: Date) => boolean);

  /** Render the calendar card without a trigger/popover. */
  inline?: boolean;
  className?: string;
  style?: CSSProperties;

  /** `id` applied to the trigger button. */
  id?: string;
  /** Renders a hidden input with this name for native form usage. */
  name?: string;

  /** UI language and digit style. Defaults to `"fa"`. */
  locale?: Locale;
  /** Overrides for any built-in text. */
  labels?: Partial<DatePickerLabels>;

  /** First day of the week (0 = Sunday … 6 = Saturday). */
  weekStartsOn?: WeekStartsOn;

  /**
   * Value format returned by `onChange`.
   * `"iso"` → `YYYY-MM-DD`, `"jalali"` → `YYYY/MM/DD`.
   */
  outputFormat?: OutputFormat;
  /** Custom formatter for the value shown on the trigger. */
  format?: (date: Date, mode: CalendarMode) => string;

  /** Show the equivalent date in the other calendar. Defaults to `true`. */
  showAlternate?: boolean;
  /** Show the "today" shortcut. Defaults to `true`. */
  showTodayButton?: boolean;
  /** Show the clear button. Defaults to `true`. */
  showClearButton?: boolean;
  /** Close the popover after picking a day. Defaults to `true`. */
  closeOnSelect?: boolean;

  /** Controlled popover state. */
  open?: boolean;
  /** Initial popover state for uncontrolled usage. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onMonthChange?: (viewDate: Date, mode: CalendarMode) => void;

  /** Render the popover in a portal. Defaults to `true`. */
  portal?: boolean;
  /** Preferred popover placement. Defaults to `"bottom-start"`. */
  placement?: PopoverPlacement;
  /** Custom z-index for the popover. */
  zIndex?: number;
  /** Text direction. Defaults to RTL for the Persian calendar. */
  dir?: "rtl" | "ltr" | "auto";

  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}
