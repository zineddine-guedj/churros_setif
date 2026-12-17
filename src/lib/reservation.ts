import type { Hours, Reservation } from "@/data/types";
import { availableTimes } from "./order";

export type SeatSlot = { date: string; time: string; seats: number };

/** Bookable slots for one service day, with the table seats still free in each. */
export function reservationSlots(
  hours: Hours,
  reservations: Reservation[],
  day: Date,
  now: Date,
): SeatSlot[] {
  return availableTimes(hours, day, now)
    .map((slot) => {
      const [date, time] = slot.split("T");
      const taken = reservations
        .filter((r) => r.type === "table" && r.status !== "cancelled")
        .filter((r) => r.date === date && r.time === time)
        .reduce((sum, r) => sum + r.party, 0);
      return { date, time, seats: hours.slotCapacity - taken };
    })
    .filter((s) => s.seats > 0);
}

const escapeText = (s: string) => s.replace(/[\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");

/** An .ics file for a reservation. Algeria is UTC+1 all year. */
export function calendarFile(r: Reservation, title: string, location: string, now: Date) {
  const start = new Date(`${r.date}T${r.time}:00+01:00`);
  const end = new Date(start.getTime() + 60 * 60_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Churros Setif//Reservations//FR",
    "BEGIN:VEVENT",
    `UID:${r.id}@churros-setif`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
