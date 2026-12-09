import { describe, expect, it } from "vitest";
import {
  formatIso,
  formatJalali,
  fromJalali,
  jalaaliMonthLength,
  parseDate,
  toJalali,
} from "../src/lib/jalali";

describe("parseDate", () => {
  it("parses ISO date strings as local midnight dates", () => {
    const date = parseDate("2024-03-20");
    expect(date).not.toBeNull();
    expect(date!.getFullYear()).toBe(2024);
    expect(date!.getMonth()).toBe(2);
    expect(date!.getDate()).toBe(20);
    expect(date!.getHours()).toBe(0);
  });

  it("never shifts a day because of UTC parsing", () => {
    expect(formatIso(parseDate("2024-01-01"))).toBe("2024-01-01");
    expect(formatIso(parseDate("2024-12-31"))).toBe("2024-12-31");
  });

  it("accepts slash separators", () => {
    expect(formatIso(parseDate("2024/01/05"))).toBe("2024-01-05");
  });

  it("normalizes Date inputs to midnight without mutating them", () => {
    const input = new Date(2024, 0, 5, 13, 45, 10);
    const parsed = parseDate(input);
    expect(parsed!.getHours()).toBe(0);
    expect(parsed).not.toBe(input);
    expect(input.getHours()).toBe(13);
  });

  it("returns null for empty or invalid values", () => {
    expect(parseDate(null)).toBeNull();
    expect(parseDate(undefined)).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("not-a-date")).toBeNull();
  });

  it("rejects impossible calendar dates instead of rolling them over", () => {
    expect(parseDate("2024-02-31")).toBeNull();
    expect(parseDate("2024-13-01")).toBeNull();
    expect(parseDate("2024-00-10")).toBeNull();
    expect(parseDate("2024-04-31")).toBeNull();
  });
});

describe("jalali conversion", () => {
  it("converts Nowruz 1403", () => {
    expect(toJalali(new Date(2024, 2, 20))).toEqual({ jy: 1403, jm: 1, jd: 1 });
  });

  it("converts Jalali back to Gregorian", () => {
    expect(formatIso(fromJalali(1403, 1, 1))).toBe("2024-03-20");
  });

  it("round-trips every day of a full year", () => {
    let date = new Date(2024, 0, 1);
    for (let index = 0; index < 370; index += 1) {
      const jalali = toJalali(date);
      expect(formatIso(fromJalali(jalali.jy, jalali.jm, jalali.jd))).toBe(formatIso(date));
      date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    }
  });

  it("knows short and long Esfand", () => {
    expect(jalaaliMonthLength(1403, 12)).toBe(30);
    expect(jalaaliMonthLength(1402, 12)).toBe(29);
  });

  it("formats Jalali dates as YYYY/MM/DD", () => {
    expect(formatJalali(new Date(2024, 3, 3))).toBe("1403/01/15");
  });
});
