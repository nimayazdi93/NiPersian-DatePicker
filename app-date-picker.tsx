"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import * as jalaali from "jalaali-js";
import {
  ArrowSquareLeft,
  ArrowSquareRight,
  Calendar,
  CloseCircle,
  ArrowDown2,
} from "iconsax-reactjs";

export type CalendarMode = "persian" | "gregorian";

export interface AppDatePickerProps {
  value?: string | Date | null;
  onChange: (isoDate: string | null) => void;
  defaultMode?: CalendarMode;
  allowModeSwitch?: boolean;
  label?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  minDate?: Date | string;
  maxDate?: Date | string;
  inline?: boolean;
  className?: string;
}

interface CalendarDay {
  date: Date;
  inCurrentMonth: boolean;
  dayNumber: number;
}

const JALALI_MONTH_NAMES = [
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

const GREGORIAN_MONTH_NAMES = [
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

const WEEKDAYS_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKDAYS_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toFaDigits(val: string | number): string {
  const str = String(val);
  return str.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function parseIso(val?: string | Date | null): Date | null {
  if (!val) return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  const parsed = new Date(val);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function formatIso(date: Date | null): string | null {
  if (!date) return null;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function fromJalali(jy: number, jm: number, jd: number): Date {
  const g = jalaali.toGregorian(jy, jm, jd);
  const date = new Date(g.gy, g.gm - 1, g.gd);
  date.setHours(0, 0, 0, 0);
  return date;
}

function toJalali(date: Date) {
  return jalaali.toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function AppDatePicker({
  value,
  onChange,
  defaultMode = "persian",
  allowModeSwitch = true,
  label,
  placeholder = "انتخاب تاریخ...",
  error,
  disabled = false,
  minDate,
  maxDate,
  inline = false,
  className = "",
}: AppDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<CalendarMode>(defaultMode);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);

  const parsedValue = useMemo(() => parseIso(value), [value]);
  const parsedMin = useMemo(() => parseIso(minDate), [minDate]);
  const parsedMax = useMemo(() => parseIso(maxDate), [maxDate]);

  // Current view anchor date for month navigation
  const [viewDate, setViewDate] = useState<Date>(() => parsedValue ?? new Date());

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync viewDate when value changes externally
  useEffect(() => {
    if (parsedValue) {
      setViewDate(parsedValue);
    }
  }, [parsedValue]);

  // Close on outside click
  useEffect(() => {
    if (inline || !isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsQuickJumpOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [inline, isOpen]);

  // Month shifting
  const shiftMonth = (delta: number) => {
    if (mode === "gregorian") {
      setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    } else {
      const { jy, jm } = toJalali(viewDate);
      let nextY = jy;
      let nextM = jm + delta;
      while (nextM > 12) {
        nextM -= 12;
        nextY += 1;
      }
      while (nextM < 1) {
        nextM += 12;
        nextY -= 1;
      }
      setViewDate(fromJalali(nextY, nextM, 1));
    }
  };

  // Header month and year label
  const headerLabel = useMemo(() => {
    if (mode === "gregorian") {
      return `${GREGORIAN_MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
    }
    const { jy, jm } = toJalali(viewDate);
    return `${JALALI_MONTH_NAMES[jm - 1]} ${toFaDigits(jy)}`;
  }, [mode, viewDate]);

  // Generate calendar days
  const calendarDays = useMemo<CalendarDay[]>(() => {
    if (mode === "gregorian") {
      const y = viewDate.getFullYear();
      const m = viewDate.getMonth();
      const firstDay = new Date(y, m, 1);
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const leading = firstDay.getDay(); // 0 is Sunday
      const days: CalendarDay[] = [];

      for (let i = leading - 1; i >= 0; i -= 1) {
        const d = new Date(y, m, -i);
        days.push({ date: d, inCurrentMonth: false, dayNumber: d.getDate() });
      }
      for (let day = 1; day <= daysInMonth; day += 1) {
        const d = new Date(y, m, day);
        days.push({ date: d, inCurrentMonth: true, dayNumber: day });
      }
      while (days.length % 7 !== 0) {
        const d = addDays(days[days.length - 1].date, 1);
        days.push({ date: d, inCurrentMonth: false, dayNumber: d.getDate() });
      }
      return days;
    } else {
      const { jy, jm } = toJalali(viewDate);
      const daysInMonth = jalaali.jalaaliMonthLength(jy, jm);
      const firstDay = fromJalali(jy, jm, 1);
      // Week starts Saturday: Saturday=0, Sunday=1, ... Friday=6
      const leading = (firstDay.getDay() + 1) % 7;
      const days: CalendarDay[] = [];

      for (let i = 0; i < leading; i += 1) {
        const d = addDays(firstDay, i - leading);
        days.push({
          date: d,
          inCurrentMonth: false,
          dayNumber: toJalali(d).jd,
        });
      }
      for (let day = 1; day <= daysInMonth; day += 1) {
        const d = fromJalali(jy, jm, day);
        days.push({ date: d, inCurrentMonth: true, dayNumber: day });
      }
      while (days.length % 7 !== 0) {
        const d = addDays(days[days.length - 1].date, 1);
        days.push({
          date: d,
          inCurrentMonth: false,
          dayNumber: toJalali(d).jd,
        });
      }
      return days;
    }
  }, [mode, viewDate]);

  // Formatted trigger label
  const formattedDisplayValue = useMemo(() => {
    if (!parsedValue) return "";
    if (mode === "persian") {
      const { jy, jm, jd } = toJalali(parsedValue);
      const paddedM = String(jm).padStart(2, "0");
      const paddedD = String(jd).padStart(2, "0");
      return toFaDigits(`${jy}/${paddedM}/${paddedD}`);
    }
    const y = parsedValue.getFullYear();
    const m = String(parsedValue.getMonth() + 1).padStart(2, "0");
    const d = String(parsedValue.getDate()).padStart(2, "0");
    return `${y}/${m}/${d}`;
  }, [parsedValue, mode]);

  // Alternate calendar preview text
  const alternatePreview = useMemo(() => {
    if (!parsedValue) return null;
    if (mode === "persian") {
      const y = parsedValue.getFullYear();
      const m = String(parsedValue.getMonth() + 1).padStart(2, "0");
      const d = String(parsedValue.getDate()).padStart(2, "0");
      return `معادل میلادی: ${y}/${m}/${d}`;
    } else {
      const { jy, jm, jd } = toJalali(parsedValue);
      return `معادل شمسی: ${toFaDigits(`${jy}/${jm}/${jd}`)}`;
    }
  }, [parsedValue, mode]);

  // Day selection
  const handleSelectDay = (date: Date) => {
    onChange(formatIso(date));
    if (!inline) {
      setIsOpen(false);
      setIsQuickJumpOpen(false);
    }
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange(null);
  };

  const handleToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setViewDate(today);
    onChange(formatIso(today));
    if (!inline) {
      setIsOpen(false);
      setIsQuickJumpOpen(false);
    }
  };

  // Quick jump lists
  const currentJalaliYear = toJalali(viewDate).jy;
  const currentGregorianYear = viewDate.getFullYear();

  const yearRange = useMemo(() => {
    if (mode === "persian") {
      const years: number[] = [];
      for (let y = 1410; y >= 1320; y--) {
        years.push(y);
      }
      return years;
    } else {
      const years: number[] = [];
      for (let y = 2035; y >= 1940; y--) {
        years.push(y);
      }
      return years;
    }
  }, [mode]);

  const monthList = mode === "persian" ? JALALI_MONTH_NAMES : GREGORIAN_MONTH_NAMES;

  const weekdays = mode === "persian" ? WEEKDAYS_FA : WEEKDAYS_EN;

  // Calendar content markup
  const calendarContent = (
    <div
      className="w-full select-none rounded-[14px] border border-smoke bg-white p-4 shadow-sm sm:w-[320px]"
      dir={mode === "persian" ? "rtl" : "ltr"}
    >
      {/* Mode Switcher */}
      {allowModeSwitch && (
        <div className="mb-3 flex rounded-[10px] bg-[#f4f5f7] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("persian");
              setIsQuickJumpOpen(false);
            }}
            className={`flex-1 rounded-[8px] py-1.5 text-center transition ${
              mode === "persian"
                ? "bg-white text-arsenic shadow-sm font-bold"
                : "text-graphite hover:text-arsenic"
            }`}
          >
            شمسی (خورشیدی)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("gregorian");
              setIsQuickJumpOpen(false);
            }}
            className={`flex-1 rounded-[8px] py-1.5 text-center transition ${
              mode === "gregorian"
                ? "bg-white text-arsenic shadow-sm font-bold"
                : "text-graphite hover:text-arsenic"
            }`}
          >
            میلادی (Gregorian)
          </button>
        </div>
      )}

      {/* Header Month / Year */}
      <div className="mb-3 flex items-center justify-between text-arsenic">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-cloud bg-white text-arsenic transition hover:border-smoke hover:bg-[#f5f5ff]"
          title="ماه قبل"
        >
          {mode === "persian" ? <ArrowSquareRight size={20} /> : <ArrowSquareLeft size={20} />}
        </button>

        <button
          type="button"
          onClick={() => setIsQuickJumpOpen((prev) => !prev)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[15px] font-bold text-arsenic transition hover:bg-cloud/60"
          title="انتخاب سریع سال و ماه"
        >
          <span>{headerLabel}</span>
          <ArrowDown2
            size={14}
            className={`transition-transform duration-200 ${isQuickJumpOpen ? "rotate-180" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-cloud bg-white text-arsenic transition hover:border-smoke hover:bg-[#f5f5ff]"
          title="ماه بعد"
        >
          {mode === "persian" ? <ArrowSquareLeft size={20} /> : <ArrowSquareRight size={20} />}
        </button>
      </div>

      {/* Quick Jump View for Year and Month */}
      {isQuickJumpOpen ? (
        <div className="py-2">
          <div className="mb-2 text-xs font-semibold text-graphite">انتخاب ماه:</div>
          <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
            {monthList.map((mName, idx) => {
              const currentMIdx =
                mode === "persian" ? toJalali(viewDate).jm - 1 : viewDate.getMonth();
              const isCurrent = currentMIdx === idx;
              return (
                <button
                  key={mName}
                  type="button"
                  onClick={() => {
                    if (mode === "persian") {
                      const { jy } = toJalali(viewDate);
                      setViewDate(fromJalali(jy, idx + 1, 1));
                    } else {
                      setViewDate(new Date(viewDate.getFullYear(), idx, 1));
                    }
                    setIsQuickJumpOpen(false);
                  }}
                  className={`rounded-[8px] border py-1.5 font-medium transition ${
                    isCurrent
                      ? "border-success bg-[rgba(15,178,123,0.1)] text-success font-bold"
                      : "border-cloud bg-white text-arsenic hover:border-smoke"
                  }`}
                >
                  {mName}
                </button>
              );
            })}
          </div>

          <div className="mb-2 mt-3 text-xs font-semibold text-graphite">انتخاب سال:</div>
          <div className="max-h-40 overflow-y-auto rounded-[8px] border border-cloud p-1 grid grid-cols-4 gap-1 text-center text-xs">
            {yearRange.map((yr) => {
              const activeYr = mode === "persian" ? currentJalaliYear : currentGregorianYear;
              const isSelectedYr = activeYr === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    if (mode === "persian") {
                      const { jm } = toJalali(viewDate);
                      setViewDate(fromJalali(yr, jm, 1));
                    } else {
                      setViewDate(new Date(yr, viewDate.getMonth(), 1));
                    }
                    setIsQuickJumpOpen(false);
                  }}
                  className={`rounded-[6px] py-1 transition ${
                    isSelectedYr
                      ? "bg-success text-white font-bold"
                      : "text-arsenic hover:bg-cloud"
                  }`}
                >
                  {mode === "persian" ? toFaDigits(yr) : yr}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsQuickJumpOpen(false)}
            className="mt-3 w-full rounded-[8px] bg-cloud/50 py-1.5 text-xs font-semibold text-arsenic transition hover:bg-cloud"
          >
            بازگشت به تقویم
          </button>
        </div>
      ) : (
        /* Standard Month Day Grid */
        <>
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-semibold text-graphite">
            {weekdays.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          {/* Days */}
          <div className="mt-1 grid grid-cols-7 gap-1 text-center">
            {calendarDays.map(({ date, inCurrentMonth, dayNumber }) => {
              const isSelected = isSameDay(date, parsedValue);
              const dayStart = new Date(date);
              dayStart.setHours(0, 0, 0, 0);

              let isPastMin = false;
              if (parsedMin) {
                const minStart = new Date(parsedMin);
                minStart.setHours(0, 0, 0, 0);
                isPastMin = dayStart < minStart;
              }

              let isFutureMax = false;
              if (parsedMax) {
                const maxEnd = new Date(parsedMax);
                maxEnd.setHours(23, 59, 59, 999);
                isFutureMax = dayStart > maxEnd;
              }

              const isDisabled = isPastMin || isFutureMax;
              const dayOfWeek = date.getDay();
              const isWeekendDay = mode === "persian" ? dayOfWeek === 5 : dayOfWeek === 0;

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDay(date)}
                  className={[
                    "flex h-9 w-full items-center justify-center rounded-[10px] border text-[13px] font-semibold transition",
                    isDisabled
                      ? "cursor-not-allowed border-transparent bg-[#ececef] text-[#b0b0b8] opacity-50"
                      : !inCurrentMonth
                        ? "border-transparent bg-transparent text-[#b0b0b8] opacity-40 hover:opacity-80"
                        : "border-cloud bg-white hover:border-smoke hover:bg-[#f5f5ff]",
                    isSelected && !isDisabled
                      ? "!border-success bg-[rgba(15,178,123,0.1)] text-success font-bold"
                      : !isDisabled && inCurrentMonth && isWeekendDay
                        ? "text-error"
                        : inCurrentMonth && !isDisabled
                          ? "text-arsenic"
                          : "",
                  ].join(" ")}
                >
                  <span>{mode === "persian" ? toFaDigits(dayNumber) : dayNumber}</span>
                </button>
              );
            })}
          </div>

          {/* Footer Bar */}
          <div className="mt-3 flex items-center justify-between border-t border-cloud pt-2.5 text-xs">
            <button
              type="button"
              onClick={handleToday}
              className="font-semibold text-[#6449fa] transition hover:underline"
            >
              امروز
            </button>

            {alternatePreview && (
              <span className="text-[11px] text-graphite truncate max-w-[170px]" dir="ltr">
                {alternatePreview}
              </span>
            )}

            {parsedValue && (
              <button
                type="button"
                onClick={handleClear}
                className="font-semibold text-error transition hover:underline"
              >
                پاک کردن
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );

  // If inline mode requested, render calendar card directly
  if (inline) {
    return <div className={`inline-block ${className}`}>{calendarContent}</div>;
  }

  // Otherwise, render Form Input Trigger + Popover
  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="mb-1.5 block text-xs font-semibold text-arsenic">{label}</label>
      )}

      {/* Trigger Button */}
      <div
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-[12px] border bg-white px-3 text-sm transition ${
          error
            ? "border-error focus:border-error"
            : isOpen
              ? "border-success ring-1 ring-success/20"
              : "border-smoke-300 hover:border-smoke"
        } ${disabled ? "cursor-not-allowed bg-smoke-50 text-graphite opacity-60" : ""}`}
      >
        <div className="flex items-center gap-2 overflow-hidden text-arsenic">
          <Calendar size={18} className="shrink-0 text-graphite" />
          {formattedDisplayValue ? (
            <span className="truncate font-medium">{formattedDisplayValue}</span>
          ) : (
            <span className="truncate text-graphite/70">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {parsedValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="text-graphite transition hover:text-error"
              title="پاک کردن تاریخ"
            >
              <CloseCircle size={16} />
            </button>
          )}
          <ArrowDown2
            size={14}
            className={`text-graphite transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-error">{error}</p>}

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-1.5 left-0 right-0 sm:right-auto sm:w-[320px] shadow-xl">
          {calendarContent}
        </div>
      )}
    </div>
  );
}

export default AppDatePicker;
