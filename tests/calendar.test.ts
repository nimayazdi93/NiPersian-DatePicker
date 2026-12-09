import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  getWeekdayLabels,
  getWeekBounds,
  getYearRange,
  isSameDay,
  isSameMonth,
  shiftMonth,
  shiftMonthClamped,
} from "../src/lib/calendar";
import { formatIso, fromJalali, parseDate } from "../src/lib/jalali";

describe("buildMonthGrid", () => {
  it("builds a Persian month grid that starts on Saturday", () => {
    const grid = buildMonthGrid(new Date(2024, 2, 1), "persian", 6);
    expect(grid.length % 7).toBe(0);
    expect(grid[0].date.getDay()).toBe(6);
  });

  it("contains 31 days for Farvardin", () => {
    const grid = buildMonthGrid(new Date(2024, 2, 20), "persian", 6);
    expect(grid.filter((day) => day.inCurrentMonth)).toHaveLength(31);
    expect(grid[0].inCurrentMonth).toBe(false);
  });

  it("contains 29 days for February 2024 (leap year)", () => {
    const grid = buildMonthGrid(new Date(2024, 1, 10), "gregorian", 0);
    expect(grid.filter((day) => day.inCurrentMonth)).toHaveLength(29);
    expect(grid[0].date.getDay()).toBe(0);
  });

  it("respects a custom first day of the week", () => {
    for (const weekStartsOn of [0, 1, 6] as const) {
      const grid = buildMonthGrid(new Date(2024, 5, 15), "gregorian", weekStartsOn);
      expect(grid[0].date.getDay()).toBe(weekStartsOn);
    }
  });

  it("labels leading and trailing days with their own day numbers", () => {
    const grid = buildMonthGrid(fromJalali(1403, 1, 1), "persian", 6);
    expect(grid[0].dayNumber).toBe(26);
  });
});

describe("month navigation", () => {
  it("rolls over the Jalali new year", () => {
    const next = shiftMonth(fromJalali(1403, 12, 15), 1, "persian");
    expect(formatIso(next)).toBe("2025-03-21");
  });

  it("rolls back before the Jalali new year", () => {
    const previous = shiftMonth(fromJalali(1404, 1, 10), -1, "persian");
    expect(formatIso(previous)).toBe("2025-02-19");
  });

  it("clamps the day when shifting months", () => {
    expect(formatIso(shiftMonthClamped(parseDate("2024-01-31")!, 1, "gregorian"))).toBe(
      "2024-02-29",
    );
  });
});

describe("weekday labels", () => {
  it("rotates Persian labels to start on Saturday", () => {
    expect(getWeekdayLabels("fa", 6)).toEqual(["ش", "ی", "د", "س", "چ", "پ", "ج"]);
  });

  it("keeps English labels starting on Sunday", () => {
    expect(getWeekdayLabels("en", 0)).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
  });
});

describe("getYearRange", () => {
  it("derives the range from min/max dates", () => {
    const years = getYearRange(
      new Date(2024, 0, 1),
      "persian",
      parseDate("2020-01-01"),
      parseDate("2030-12-31"),
    );
    expect(years[0]).toBe(1409);
    expect(years[years.length - 1]).toBe(1398);
  });

  it("falls back to a window around the view year", () => {
    const years = getYearRange(new Date(2024, 0, 1), "gregorian", null, null, 10);
    expect(years[0]).toBe(2034);
    expect(years[years.length - 1]).toBe(2014);
  });
});

describe("helpers", () => {
  it("compares days and months", () => {
    expect(isSameDay(new Date(2024, 0, 1), new Date(2024, 0, 1, 20))).toBe(true);
    expect(isSameDay(new Date(2024, 0, 1), new Date(2024, 0, 2))).toBe(false);
    expect(isSameMonth(new Date(2024, 0, 1), new Date(2024, 0, 31), "gregorian")).toBe(true);
    expect(isSameMonth(fromJalali(1403, 1, 1), fromJalali(1403, 1, 31), "persian")).toBe(true);
    expect(isSameMonth(fromJalali(1403, 1, 1), fromJalali(1403, 2, 1), "persian")).toBe(false);
  });

  it("computes week bounds", () => {
    const { start, end } = getWeekBounds(new Date(2024, 2, 20), 6);
    expect(formatIso(start)).toBe("2024-03-16");
    expect(formatIso(end)).toBe("2024-03-22");
  });
});
