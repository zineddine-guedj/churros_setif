import type { Hours } from "@/data/types";
import { localDay } from "./admin";

export type OpenStatus = { open: true; until: string } | { open: false; opensToday?: string };

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Opening hours for one date: its exception if there is one, else its weekday. */
function dayHours(hours: Hours, date: Date) {
  const exception = hours.exceptions.find((e) => e.date === localDay(date));
  if (exception)
    return exception.closed || !exception.open || !exception.close
      ? null
      : { open: exception.open, close: exception.close };
  const weekly = hours.weekly.find((d) => d.day === date.getDay());
  return !weekly || weekly.closed ? null : { open: weekly.open, close: weekly.close };
}

/** Whether the shop is open at `now`. Hours that close at or before they open run past midnight. */
export function openStatus(hours: Hours, now: Date): OpenStatus {
  const t = now.getHours() * 60 + now.getMinutes();
  const yesterday = dayHours(hours, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  if (
    yesterday &&
    minutes(yesterday.close) <= minutes(yesterday.open) &&
    t < minutes(yesterday.close)
  )
    return { open: true, until: yesterday.close };
  const today = dayHours(hours, now);
  if (!today) return { open: false };
  const open = minutes(today.open);
  const close = minutes(today.close);
  if (t < open) return { open: false, opensToday: today.open };
  if (close <= open || t < close) return { open: true, until: today.close };
  return { open: false };
}
