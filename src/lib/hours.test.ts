import { describe, expect, it } from "vitest";
import type { Hours } from "@/data/types";
import { openStatus } from "./hours";

const week = (open: string, close: string): Hours["weekly"] =>
  [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open, close, closed: false }));
const hours = (h: Partial<Hours> = {}): Hours => ({
  weekly: week("10:00", "22:00"),
  exceptions: [],
  slotCapacity: 20,
  ...h,
});
// Thursday 17 December 2026, local time.
const at = (time: string, date = "2026-12-17") => new Date(`${date}T${time}`);

describe("openStatus", () => {
  it("is open during opening hours, until closing time", () => {
    expect(openStatus(hours(), at("12:30"))).toEqual({ open: true, until: "22:00" });
  });
  it("is closed before opening, and says when it opens today", () => {
    expect(openStatus(hours(), at("08:00"))).toEqual({ open: false, opensToday: "10:00" });
  });
  it("is closed after closing, with nothing more today", () => {
    expect(openStatus(hours(), at("22:00"))).toEqual({ open: false });
  });
  it("is closed all day on a closed weekday", () => {
    const weekly = week("10:00", "22:00").map((d) => (d.day === 4 ? { ...d, closed: true } : d));
    expect(openStatus(hours({ weekly }), at("12:00"))).toEqual({ open: false });
  });
  it("follows an exception for today over the weekly hours", () => {
    const exceptions = [{ date: "2026-12-17", closed: false, open: "14:00", close: "18:00" }];
    expect(openStatus(hours({ exceptions }), at("12:00"))).toEqual({
      open: false,
      opensToday: "14:00",
    });
    expect(
      openStatus(hours({ exceptions: [{ date: "2026-12-17", closed: true }] }), at("12:00")),
    ).toEqual({ open: false });
  });
  it("handles hours that run past midnight", () => {
    const late = hours({ weekly: week("18:00", "01:00") });
    expect(openStatus(late, at("23:30"))).toEqual({ open: true, until: "01:00" });
    expect(openStatus(late, at("00:30"))).toEqual({ open: true, until: "01:00" });
    expect(openStatus(late, at("02:00"))).toEqual({ open: false, opensToday: "18:00" });
  });
});
