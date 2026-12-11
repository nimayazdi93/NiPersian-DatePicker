"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown2,
  ArrowLeft2,
  ArrowRight2,
  Calendar,
  CloseCircle,
} from "iconsax-reactjs";

import {
  addDays,
  formatIso,
  formatJalali,
  fromJalali,
  parseDate,
  startOfDay,
  toJalali,
} from "./lib/jalali";
import {
  buildMonthGrid,
  getWeekdayLabels,
  getWeekBounds,
  getYearRange,
  isSameDay,
  isSameMonth,
  isWeekend,
  shiftMonth,
  shiftMonthClamped,
  startOfMonth,
} from "./lib/calendar";
import { getLabels, getMonthNames, localizeDigits } from "./lib/labels";
import type { CalendarMode, Locale, PersianDatePickerProps } from "./types";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

function defaultWeekStart(mode: CalendarMode) {
  return mode === "persian" ? 6 : 0;
}

function defaultDirection(mode: CalendarMode): "rtl" | "ltr" {
  return mode === "persian" ? "rtl" : "ltr";
}

export function PersianDatePicker(props: PersianDatePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    mode: modeProp,
    defaultMode = "persian",
    onModeChange,
    allowModeSwitch = true,
    label,
    placeholder,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    minDate,
    maxDate,
    disabledDates,
    inline = false,
    className,
    style,
    id,
    name,
    locale = "fa",
    labels: labelOverrides,
    weekStartsOn: weekStartsOnProp,
    outputFormat = "iso",
    format,
    showAlternate = true,
    showTodayButton = true,
    showClearButton = true,
    closeOnSelect = true,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onMonthChange,
    portal = true,
    placement = "bottom-start",
    zIndex,
    dir,
  } = props;

  const ariaLabel = props["aria-label"];
  const ariaLabelledBy = props["aria-labelledby"];
  const ariaDescribedBy = props["aria-describedby"];

  /* ------------------------------------------------------------------ */
  /* IDs                                                                 */
  /* ------------------------------------------------------------------ */

  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const triggerId = id ?? `ndp-trigger-${reactId}`;
  const panelId = `ndp-panel-${reactId}`;
  const errorId = `ndp-error-${reactId}`;
  const labelId = `ndp-label-${reactId}`;
  const valueId = `ndp-value-${reactId}`;
  const hintId = `ndp-hint-${reactId}`;

  /* ------------------------------------------------------------------ */
  /* Controlled / uncontrolled state                                     */
  /* ------------------------------------------------------------------ */

  const isValueControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | null>(() =>
    parseDate(defaultValue),
  );
  const selectedDate = isValueControlled ? parseDate(value) : uncontrolledValue;

  const isModeControlled = modeProp !== undefined;
  const [uncontrolledMode, setUncontrolledMode] = useState<CalendarMode>(defaultMode);
  const calendarMode = isModeControlled ? modeProp : uncontrolledMode;

  const isOpenControlled = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = inline || (isOpenControlled ? Boolean(openProp) : uncontrolledOpen);

  const min = useMemo(() => parseDate(minDate), [minDate]);
  const max = useMemo(() => parseDate(maxDate), [maxDate]);

  const [viewDate, setViewDate] = useState<Date>(
    () => parseDate(value) ?? parseDate(defaultValue) ?? startOfDay(new Date()),
  );
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);
  const [isQuickJumpOpen, setQuickJumpOpen] = useState(false);
  const [isMounted, setMounted] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
    maxHeight?: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const yearListRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const lastFocusSyncRef = useRef<number | null>(null);

  /* ------------------------------------------------------------------ */
  /* Derived                                                             */
  /* ------------------------------------------------------------------ */

  const direction: "rtl" | "ltr" =
    dir === "rtl" || dir === "ltr" ? dir : defaultDirection(calendarMode);
  // The mode tabs must not mirror when the calendar direction flips, so their
  // direction follows the explicit `dir` prop or the locale, never the mode.
  const chromeDirection: "rtl" | "ltr" =
    dir === "rtl" || dir === "ltr" ? dir : locale === "fa" ? "rtl" : "ltr";
  // Gregorian content is Latin (months, weekdays, digits); localize the whole
  // interface to English as well so the footer and ARIA labels never stay
  // Persian while the calendar shows an English Gregorian month.
  const uiLocale: Locale =
    locale === "fa" && calendarMode === "gregorian" ? "en" : locale;
  const digitLocale: Locale = uiLocale;
  const weekStartsOn = weekStartsOnProp ?? defaultWeekStart(calendarMode);
  const t = useMemo(() => getLabels(uiLocale, labelOverrides), [uiLocale, labelOverrides]);

  const digits = useCallback(
    (input: string | number) => localizeDigits(input, digitLocale),
    [digitLocale],
  );

  const viewJalali = useMemo(() => toJalali(viewDate), [viewDate]);
  const monthNames = useMemo(() => getMonthNames(calendarMode, locale), [calendarMode, locale]);
  const activeMonthIndex =
    calendarMode === "gregorian" ? viewDate.getMonth() : viewJalali.jm - 1;
  const activeYear = calendarMode === "gregorian" ? viewDate.getFullYear() : viewJalali.jy;
  const headerLabel = `${monthNames[activeMonthIndex]} ${digits(activeYear)}`;

  const calendarDays = useMemo(
    () => buildMonthGrid(viewDate, calendarMode, weekStartsOn),
    [viewDate, calendarMode, weekStartsOn],
  );

  const weekdayLabels = useMemo(
    () => getWeekdayLabels(uiLocale, weekStartsOn),
    [uiLocale, weekStartsOn],
  );

  const yearRange = useMemo(
    () => getYearRange(viewDate, calendarMode, min, max),
    [viewDate, calendarMode, min, max],
  );

  const isDateDisabled = useCallback(
    (date: Date) => {
      const day = startOfDay(date);
      if (min && day < min) return true;
      if (max && day > max) return true;
      if (!disabledDates) return false;
      if (typeof disabledDates === "function") return disabledDates(day);
      return disabledDates.some((item) => isSameDay(parseDate(item), day));
    },
    [min, max, disabledDates],
  );

  const displayValue = useMemo(() => {
    if (!selectedDate) return "";
    if (format) return format(selectedDate, calendarMode);

    if (calendarMode === "gregorian") {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      return localizeDigits(`${year}/${month}/${day}`, digitLocale);
    }

    const jalali = toJalali(selectedDate);
    const month = String(jalali.jm).padStart(2, "0");
    const day = String(jalali.jd).padStart(2, "0");
    return localizeDigits(`${jalali.jy}/${month}/${day}`, digitLocale);
  }, [selectedDate, format, calendarMode, digitLocale]);

  const alternatePreview = useMemo(() => {
    if (!selectedDate || !showAlternate) return null;

    if (calendarMode === "persian") {
      const iso = formatIso(selectedDate) ?? "";
      return `${t.gregorianEquivalent}: ${localizeDigits(iso.replace(/-/g, "/"), digitLocale)}`;
    }

    const jalali = toJalali(selectedDate);
    return `${t.persianEquivalent}: ${localizeDigits(
      `${jalali.jy}/${jalali.jm}/${jalali.jd}`,
      digitLocale,
    )}`;
  }, [selectedDate, showAlternate, calendarMode, t, digitLocale]);

  const placeholderText = placeholder ?? t.placeholder;

  const outputValue = useCallback(
    (date: Date) => (outputFormat === "jalali" ? formatJalali(date) : (formatIso(date) as string)),
    [outputFormat],
  );

  const rovingIso = useMemo(() => {
    const candidate = focusedDate ?? selectedDate;
    const candidateIso = candidate ? formatIso(candidate) : null;
    const candidateIsUsable =
      candidateIso !== null &&
      calendarDays.some(
        (day) => !isDateDisabled(day.date) && formatIso(day.date) === candidateIso,
      );
    if (candidateIsUsable) return candidateIso;
    const firstEnabled = calendarDays.find((day) => !isDateDisabled(day.date));
    return firstEnabled ? formatIso(firstEnabled.date) : null;
  }, [focusedDate, selectedDate, calendarDays, isDateDisabled]);

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (inline) return;
      if (!isOpenControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [inline, isOpenControlled, onOpenChange],
  );

  const close = useCallback(() => {
    setOpen(false);
    setQuickJumpOpen(false);
  }, [setOpen]);

  const changeView = useCallback(
    (next: Date) => {
      setViewDate(next);
      onMonthChange?.(next, calendarMode);
    },
    [calendarMode, onMonthChange],
  );

  const selectDate = useCallback(
    (date: Date) => {
      if (readOnly || isDateDisabled(date)) return;
      const normalized = startOfDay(date);
      if (!isValueControlled) setUncontrolledValue(normalized);
      onChange?.(outputValue(normalized), normalized);
      setFocusedDate(normalized);
      if (!inline && closeOnSelect) {
        restoreFocusRef.current = true;
        close();
      }
    },
    [
      readOnly,
      isDateDisabled,
      isValueControlled,
      onChange,
      outputValue,
      inline,
      closeOnSelect,
      close,
    ],
  );

  const clearValue = useCallback(
    (event?: ReactMouseEvent) => {
      event?.stopPropagation();
      if (readOnly) return;
      if (!isValueControlled) setUncontrolledValue(null);
      onChange?.(null, null);
    },
    [readOnly, isValueControlled, onChange],
  );

  const goToMonth = useCallback(
    (delta: number) => {
      const next = shiftMonth(viewDate, delta, calendarMode);
      changeView(next);
      setFocusedDate((previous) =>
        previous ? shiftMonthClamped(previous, delta, calendarMode) : next,
      );
    },
    [viewDate, calendarMode, changeView],
  );

  const selectMonth = useCallback(
    (monthIndex: number) => {
      const next =
        calendarMode === "gregorian"
          ? new Date(viewDate.getFullYear(), monthIndex, 1)
          : fromJalali(viewJalali.jy, monthIndex + 1, 1);
      changeView(next);
      setFocusedDate(next);
      setQuickJumpOpen(false);
    },
    [calendarMode, viewDate, viewJalali.jy, changeView],
  );

  const selectYear = useCallback(
    (year: number) => {
      const next =
        calendarMode === "gregorian"
          ? new Date(year, viewDate.getMonth(), 1)
          : fromJalali(year, viewJalali.jm, 1);
      changeView(next);
      setFocusedDate(next);
      setQuickJumpOpen(false);
    },
    [calendarMode, viewDate, viewJalali.jm, changeView],
  );

  const changeMode = useCallback(
    (nextMode: CalendarMode) => {
      if (nextMode === calendarMode) return;
      if (!isModeControlled) setUncontrolledMode(nextMode);
      onModeChange?.(nextMode);
      setQuickJumpOpen(false);
    },
    [calendarMode, isModeControlled, onModeChange],
  );

  const goToToday = useCallback(() => {
    const today = startOfDay(new Date());
    setViewDate(today);
    setFocusedDate(today);
    if (!isDateDisabled(today)) {
      selectDate(today);
    } else {
      pendingFocusRef.current = true;
    }
  }, [isDateDisabled, selectDate]);

  const handleGridKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const current = focusedDate ?? selectedDate ?? startOfDay(new Date());
      const moveFocus = (days: number) => {
        event.preventDefault();
        pendingFocusRef.current = true;
        setFocusedDate(addDays(current, days));
      };

      switch (event.key) {
        case "ArrowLeft":
          moveFocus(direction === "rtl" ? 1 : -1);
          break;
        case "ArrowRight":
          moveFocus(direction === "rtl" ? -1 : 1);
          break;
        case "ArrowUp":
          moveFocus(-7);
          break;
        case "ArrowDown":
          moveFocus(7);
          break;
        case "Home": {
          event.preventDefault();
          pendingFocusRef.current = true;
          setFocusedDate(getWeekBounds(current, weekStartsOn).start);
          break;
        }
        case "End": {
          event.preventDefault();
          pendingFocusRef.current = true;
          setFocusedDate(getWeekBounds(current, weekStartsOn).end);
          break;
        }
        case "PageUp":
          event.preventDefault();
          pendingFocusRef.current = true;
          setFocusedDate(shiftMonthClamped(current, -1, calendarMode));
          break;
        case "PageDown":
          event.preventDefault();
          pendingFocusRef.current = true;
          setFocusedDate(shiftMonthClamped(current, 1, calendarMode));
          break;
        case "Enter":
        case " ":
        case "Spacebar":
          event.preventDefault();
          selectDate(current);
          break;
        default:
          break;
      }
    },
    [focusedDate, selectedDate, direction, weekStartsOn, calendarMode, selectDate],
  );

  /* ------------------------------------------------------------------ */
  /* Effects                                                             */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedTimestamp = selectedDate ? selectedDate.getTime() : null;
  useEffect(() => {
    if (selectedTimestamp === null) return;
    setViewDate(new Date(selectedTimestamp));
  }, [selectedTimestamp]);

  // Reset transient UI and move focus into the grid when the popover opens.
  useEffect(() => {
    if (!isOpen || inline) return;
    restoreFocusRef.current = false;
    setQuickJumpOpen(false);
    setFocusedDate(selectedDate ?? startOfDay(new Date()));
    pendingFocusRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, inline]);

  // Keep the visible month in sync with keyboard focus.
  useEffect(() => {
    if (!focusedDate) return;
    const key = focusedDate.getTime();
    if (lastFocusSyncRef.current === key) return;
    lastFocusSyncRef.current = key;
    if (!isSameMonth(focusedDate, viewDate, calendarMode)) {
      setViewDate(startOfMonth(focusedDate, calendarMode));
    }
  }, [focusedDate, viewDate, calendarMode]);

  // Move DOM focus to the roving day after keyboard navigation.
  useEffect(() => {
    if (!isOpen || isQuickJumpOpen || !pendingFocusRef.current) return;
    const target = focusedDate;
    if (!target) return;
    const iso = formatIso(target);
    if (!iso) return;
    const element = panelRef.current?.querySelector<HTMLButtonElement>(
      `[data-ndp-date="${iso}"]`,
    );
    if (element && !element.disabled) {
      element.focus({ preventScroll: true });
    }
    pendingFocusRef.current = false;
  }, [isOpen, isMounted, isQuickJumpOpen, focusedDate, viewDate, calendarMode]);

  // Outside click.
  useEffect(() => {
    if (inline || !isOpen) return;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [inline, isOpen, close]);

  // Escape closes the popover.
  useEffect(() => {
    if (inline || !isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close();
      triggerRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [inline, isOpen, close]);

  // Return focus to the trigger when choosing a day closes the popover, so
  // keyboard selection never drops focus onto <body>.
  useEffect(() => {
    if (inline || isOpen || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [inline, isOpen]);

  // Scroll the selected year into view inside the quick-jump panel.
  useEffect(() => {
    if (!isQuickJumpOpen) return;
    const list = yearListRef.current;
    if (!list) return;
    const element = list.querySelector<HTMLButtonElement>(`[data-ndp-year="${activeYear}"]`);
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ block: "nearest" });
    }
  }, [isQuickJumpOpen, activeYear, calendarMode]);

  const updatePosition = useCallback(() => {
    if (!portal || inline) return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    // Use the *natural* height so a previously applied max-height cannot make
    // the panel oscillate between "fits" and "clipped" across measurements.
    const panelHeight = Math.max(panelRect.height, panel.scrollHeight);
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 8;
    const gap = 6;

    const prefersTop = placement.startsWith("top");
    const spaceBelow = viewportHeight - margin - (triggerRect.bottom + gap);
    const spaceAbove = triggerRect.top - gap - margin;
    const fitsBelow = panelHeight <= spaceBelow;
    const fitsAbove = panelHeight <= spaceAbove;

    let top = triggerRect.bottom + gap;
    if ((prefersTop && fitsAbove) || (!fitsBelow && fitsAbove)) {
      top = triggerRect.top - gap - panelHeight;
    }

    // When neither side fits, pin the panel to the roomier side and let it
    // scroll internally instead of overflowing the viewport.
    let maxHeight: number | undefined;
    if (!fitsBelow && !fitsAbove) {
      if (spaceBelow >= spaceAbove) {
        top = triggerRect.bottom + gap;
        maxHeight = Math.max(160, spaceBelow);
      } else {
        top = margin;
        maxHeight = Math.max(160, spaceAbove);
      }
    }

    const alignStart = placement.endsWith("start");
    const isRtl = direction === "rtl";
    let left = alignStart
      ? isRtl
        ? triggerRect.right - panelRect.width
        : triggerRect.left
      : isRtl
        ? triggerRect.left
        : triggerRect.right - panelRect.width;

    left = Math.min(Math.max(margin, left), Math.max(margin, viewportWidth - panelRect.width - margin));

    setPopoverPosition({ top: Math.max(margin, top), left, maxHeight });
  }, [portal, inline, placement, direction]);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || inline || !portal || !isMounted) return;
    updatePosition();

    const panel = panelRef.current;
    let observer: ResizeObserver | null = null;
    if (panel && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updatePosition());
      observer.observe(panel);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, inline, portal, isMounted, updatePosition, isQuickJumpOpen, calendarMode]);

  /* ------------------------------------------------------------------ */
  /* Rendering helpers                                                   */
  /* ------------------------------------------------------------------ */

  const prevIcon = direction === "rtl" ? <ArrowRight2 size={20} /> : <ArrowLeft2 size={20} />;
  const nextIcon = direction === "rtl" ? <ArrowLeft2 size={20} /> : <ArrowRight2 size={20} />;

  const formatDayLabel = (date: Date, dayNumber: number) => {
    if (calendarMode === "gregorian") {
      return `${digits(dayNumber)} ${monthNames[date.getMonth()]} ${digits(date.getFullYear())}`;
    }
    const jalali = toJalali(date);
    return `${digits(dayNumber)} ${monthNames[jalali.jm - 1]} ${digits(jalali.jy)}`;
  };

  const panelStyle: CSSProperties | undefined =
    portal && !inline
      ? {
          top: popoverPosition?.top ?? 0,
          left: popoverPosition?.left ?? 0,
          maxHeight: popoverPosition?.maxHeight,
          overflowY: popoverPosition?.maxHeight ? "auto" : undefined,
          visibility: popoverPosition ? "visible" : "hidden",
          zIndex,
        }
      : undefined;

  const describedBy =
    [ariaDescribedBy, error ? errorId : null, required || readOnly ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined;
  const triggerLabelledBy =
    ariaLabelledBy ?? (!ariaLabel && label ? `${labelId} ${valueId}` : undefined);

  const calendarPanel = (
    <div
      ref={panelRef}
      id={panelId}
      className={cn(
        "ndp",
        "ndp-panel",
        inline && "ndp-panel--inline",
        portal && !inline && "ndp-panel--portal",
      )}
      dir={direction}
      lang={uiLocale}
      role={inline ? "group" : "dialog"}
      aria-label={inline ? (ariaLabel ?? t.calendarDialog) : t.calendarDialog}
      aria-modal={inline ? undefined : false}
      style={panelStyle}
    >
      {allowModeSwitch && (
        <div className="ndp-modes" dir={chromeDirection}>
          <button
            type="button"
            className={cn("ndp-mode", calendarMode === "persian" && "ndp-mode--active")}
            aria-pressed={calendarMode === "persian"}
            onClick={() => changeMode("persian")}
          >
            {t.persianTab}
          </button>
          <button
            type="button"
            className={cn("ndp-mode", calendarMode === "gregorian" && "ndp-mode--active")}
            aria-pressed={calendarMode === "gregorian"}
            onClick={() => changeMode("gregorian")}
          >
            {t.gregorianTab}
          </button>
        </div>
      )}

      <div className="ndp-header">
        <button
          type="button"
          className="ndp-nav"
          onClick={() => goToMonth(-1)}
          aria-label={t.previousMonth}
          title={t.previousMonth}
        >
          {prevIcon}
        </button>

        <button
          type="button"
          className="ndp-title"
          onClick={() => setQuickJumpOpen((previous) => !previous)}
          aria-expanded={isQuickJumpOpen}
          title={t.selectMonth.replace(/[:：]\s*$/, "")}
        >
          <span>{headerLabel}</span>
          <ArrowDown2
            size={14}
            className={cn("ndp-icon", isQuickJumpOpen && "ndp-chevron--open")}
            aria-hidden
          />
        </button>

        <button
          type="button"
          className="ndp-nav"
          onClick={() => goToMonth(1)}
          aria-label={t.nextMonth}
          title={t.nextMonth}
        >
          {nextIcon}
        </button>
      </div>

      {isQuickJumpOpen ? (
        <div className="ndp-quick">
          <div className="ndp-quick-heading">{t.selectMonth}</div>
          <div className="ndp-month-grid">
            {monthNames.map((monthName, index) => (
              <button
                key={monthName}
                type="button"
                className={cn(
                  "ndp-quick-cell",
                  index === activeMonthIndex && "ndp-quick-cell--current",
                )}
                aria-pressed={index === activeMonthIndex}
                onClick={() => selectMonth(index)}
              >
                {monthName}
              </button>
            ))}
          </div>

          <div className="ndp-quick-heading">{t.selectYear}</div>
          <div className="ndp-year-list" ref={yearListRef}>
            {yearRange.map((year) => (
              <button
                key={year}
                type="button"
                data-ndp-year={year}
                className={cn(
                  "ndp-year-cell",
                  year === activeYear && "ndp-year-cell--current",
                )}
                aria-pressed={year === activeYear}
                onClick={() => selectYear(year)}
              >
                {digits(year)}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ndp-back"
            onClick={() => setQuickJumpOpen(false)}
          >
            {t.backToCalendar}
          </button>
        </div>
      ) : (
        <>
          <div className="ndp-weekdays" aria-hidden>
            {weekdayLabels.map((weekday, index) => (
              <span key={`${weekday}-${index}`} className="ndp-weekday">
                {weekday}
              </span>
            ))}
          </div>

          <div className="ndp-days" onKeyDown={handleGridKeyDown}>
            {calendarDays.map((day) => {
              const iso = formatIso(day.date) ?? "";
              const isSelected = isSameDay(day.date, selectedDate);
              const isDisabledDay = isDateDisabled(day.date);
              const isToday = isSameDay(day.date, new Date());
              const isWeekendDay = isWeekend(day.date, calendarMode);
              const isTabbable = iso === rovingIso;

              return (
                <button
                  key={iso}
                  type="button"
                  data-ndp-date={iso}
                  className={cn(
                    "ndp-day",
                    !day.inCurrentMonth && "ndp-day--outside",
                    isDisabledDay && "ndp-day--disabled",
                    isSelected && !isDisabledDay && "ndp-day--selected",
                    isToday && "ndp-day--today",
                    isWeekendDay &&
                      day.inCurrentMonth &&
                      !isDisabledDay &&
                      !isSelected &&
                      "ndp-day--weekend",
                  )}
                  disabled={isDisabledDay}
                  tabIndex={isTabbable ? 0 : -1}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={formatDayLabel(day.date, day.dayNumber)}
                  onFocus={() => setFocusedDate(day.date)}
                  onClick={() => selectDate(day.date)}
                >
                  <span>{digits(day.dayNumber)}</span>
                </button>
              );
            })}
          </div>

          <div className="ndp-footer">
            {showTodayButton ? (
              <button type="button" className="ndp-link ndp-link--today" onClick={goToToday}>
                {t.today}
              </button>
            ) : (
              <span />
            )}

            {alternatePreview && (
              <span className="ndp-alternate" dir="ltr">
                {alternatePreview}
              </span>
            )}

            {selectedDate && showClearButton ? (
              <button type="button" className="ndp-link ndp-link--danger" onClick={clearValue}>
                {t.clear}
              </button>
            ) : (
              <span />
            )}
          </div>
        </>
      )}
    </div>
  );

  /* ------------------------------------------------------------------ */
  /* Inline mode                                                         */
  /* ------------------------------------------------------------------ */

  if (inline) {
    return (
      <div
        className={cn("ndp", "ndp-inline", className)}
        style={style}
        dir={direction}
      >
        {calendarPanel}
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /* Field + popover                                                     */
  /* ------------------------------------------------------------------ */

  const toggleOpen = () => {
    if (disabled || readOnly) return;
    if (isOpen) {
      close();
    } else {
      setOpen(true);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("ndp", "ndp-field", className)}
      style={style}
      dir={direction}
    >
      {name && (
        <input
          type="hidden"
          name={name}
          value={selectedDate ? outputValue(selectedDate) : ""}
          disabled={disabled}
        />
      )}

      {label && (
        <label className="ndp-label" id={labelId} htmlFor={triggerId}>
          {label}
          {required && (
            <span className="ndp-required" aria-hidden>
              *
            </span>
          )}
        </label>
      )}

      {(required || readOnly) && (
        <span className="ndp-sr-only" id={hintId}>
          {[required ? t.required : null, readOnly ? t.readOnly : null]
            .filter(Boolean)
            .join(" ")}
        </span>
      )}

      <div className={cn("ndp-trigger-wrap", showClearButton && selectedDate && "ndp-trigger-wrap--clearable")}>
        <button
          ref={triggerRef}
          type="button"
          id={triggerId}
          className={cn(
            "ndp-trigger",
            isOpen && "ndp-trigger--open",
            error && "ndp-trigger--error",
            disabled && "ndp-trigger--disabled",
            readOnly && "ndp-trigger--readonly",
          )}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-label={ariaLabel}
          aria-labelledby={triggerLabelledBy}
          onClick={toggleOpen}
        >
          <span className="ndp-trigger-content">
            <Calendar size={18} className="ndp-icon ndp-icon--muted" aria-hidden />
            {displayValue ? (
              <span className="ndp-value" id={valueId}>{displayValue}</span>
            ) : (
              <span className="ndp-placeholder" id={valueId}>{placeholderText}</span>
            )}
          </span>

          <ArrowDown2
            size={14}
            className={cn("ndp-icon ndp-chevron", isOpen && "ndp-chevron--open")}
            aria-hidden
          />
        </button>

        {selectedDate && showClearButton && !disabled && !readOnly && (
          <button
            type="button"
            className="ndp-clear"
            onClick={clearValue}
            aria-label={t.clearDate}
            title={t.clearDate}
            tabIndex={-1}
          >
            <CloseCircle size={16} aria-hidden />
          </button>
        )}
      </div>

      {error && (
        <p className="ndp-error" id={errorId} role="alert">
          {error}
        </p>
      )}

      {isOpen &&
        !inline &&
        (portal ? (
          isMounted && createPortal(calendarPanel, document.body)
        ) : (
          <div
            className={cn(
              "ndp-popover",
              placement.startsWith("top") && "ndp-popover--top",
              placement.endsWith("end") && "ndp-popover--end",
            )}
            style={zIndex !== undefined ? { zIndex } : undefined}
          >
            {calendarPanel}
          </div>
        ))}
    </div>
  );
}

export default PersianDatePicker;
