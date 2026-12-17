import { describe, expect, it } from "vitest";
import type { Hours, Reservation } from "@/data/types";
import { calendarFile, reservationSlots } from "./reservation";

const hours = (open = "10:00", close = "12:00"): Hours => ({
  weekly: Array.from({ length: 7 }, (_, day) => ({ day, open, close, closed: false })),
  exceptions: [],
  slotCapacity: 10,
});
const now = new Date(2026, 11, 17, 7, 0);
const booked = (over: Partial<Reservation>): Reservation => ({
  id: "r",
  date: "2026-12-17",
  time: "10:30",
  party: 4,
  type: "table",
  customer: { name: "A", phone: "+213661234567" },
  notes: "",
  status: "new",
  ...over,
});
const slots = (rs: Reservation[] = [], h = hours(), at = now) =>
  reservationSlots(h, rs, new Date(2026, 11, 17), at);

describe("reservationSlots", () => {
  it("offers every half hour between opening and closing, with all seats free", () => {
    expect(slots()).toEqual(
      ["10:00", "10:30", "11:00", "11:30"].map((time) => ({ date: "2026-12-17", time, seats: 10 })),
    );
  });
  it("subtracts the guests of table reservations on that slot", () => {
    expect(slots([booked({}), booked({ party: 3 })])[1].seats).toBe(3);
  });
  it("drops a slot with no seats left", () => {
    expect(slots([booked({ party: 10 })]).map((s) => s.time)).toEqual(["10:00", "11:00", "11:30"]);
  });
  it("frees the seats of a cancelled reservation", () => {
    expect(slots([booked({ party: 10, status: "cancelled" })])).toHaveLength(4);
  });
  it("does not count event requests against table seats", () => {
    expect(slots([booked({ type: "event", party: 80 })])[1].seats).toBe(10);
  });
  it("needs at least 30 minutes' notice", () => {
    expect(slots([], hours(), new Date(2026, 11, 17, 10, 40)).map((s) => s.time)).toEqual([
      "11:30",
    ]);
  });
  it("offers nothing on a day that has passed", () => {
    expect(slots([], hours(), new Date(2026, 11, 18, 7, 0))).toEqual([]);
  });
  it("offers nothing on a weekly closing day", () => {
    const h = hours();
    h.weekly[4].closed = true; // 17 Dec 2026 is a Thursday
    expect(slots([], h)).toEqual([]);
  });
  it("offers nothing on an exceptional closure", () => {
    expect(slots([], { ...hours(), exceptions: [{ date: "2026-12-17", closed: true }] })).toEqual(
      [],
    );
  });
  it("uses the special hours of an exception", () => {
    const h = {
      ...hours(),
      exceptions: [{ date: "2026-12-17", closed: false, open: "15:00", close: "16:00" }],
    };
    expect(slots([], h).map((s) => s.time)).toEqual(["15:00", "15:30"]);
  });
  it("dates slots after midnight on the next calendar day", () => {
    expect(slots([], hours("23:00", "01:00")).map((s) => `${s.date} ${s.time}`)).toEqual([
      "2026-12-17 23:00",
      "2026-12-17 23:30",
      "2026-12-18 00:00",
      "2026-12-18 00:30",
    ]);
  });
});

describe("calendarFile", () => {
  const file = calendarFile(
    booked({ id: "abc" }),
    "Table, Churros Sétif",
    "Park Mall; 2ème étage\nSétif",
    now,
  );
  it("converts Algerian local time (UTC+1) to UTC, one hour long", () => {
    expect(file).toContain("DTSTART:20261217T093000Z\r\n");
    expect(file).toContain("DTEND:20261217T103000Z\r\n");
  });
  it("escapes commas, semicolons and line breaks in text", () => {
    expect(file).toContain("SUMMARY:Table\\, Churros Sétif\r\n");
    expect(file).toContain("LOCATION:Park Mall\\; 2ème étage\\nSétif\r\n");
  });
  it("is a complete calendar with a stable event id", () => {
    expect(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(file).toContain("UID:abc@churros-setif\r\n");
    expect(file.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n")).toBe(true);
  });
});
