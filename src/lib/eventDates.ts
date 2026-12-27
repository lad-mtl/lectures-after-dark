import type { EventData } from "../types/content";
// Persisted flags age out. Reclassify whenever events cross a fetch boundary.
// Omit unknown dates rather than advertising an event as upcoming or past.
export function refreshEventDates<T extends { startsAt: string; isPast: boolean }>(
  events: T[],
  now = Date.now(),
): T[] {
  return events.flatMap((event) => {
    const startsAt = typeof event?.startsAt === "string" ? Date.parse(event.startsAt) : NaN;
    return Number.isFinite(startsAt) ? [{ ...event, isPast: startsAt <= now }] : [];
  });
}

type StartsAt = Pick<EventData, "startsAt">;

function formatInMontreal(event: StartsAt, options: Intl.DateTimeFormatOptions) {
  if (!Number.isFinite(Date.parse(event.startsAt))) return "";
  return new Intl.DateTimeFormat("en-CA", {
    ...options,
    timeZone: "America/Toronto",
  }).format(new Date(event.startsAt));
}

export function eventDate(event: StartsAt) {
  return formatInMontreal(event, { day: "numeric", month: "short", year: "numeric" });
}

export function eventYear(event: StartsAt) {
  return formatInMontreal(event, { year: "numeric" });
}

export function eventMonth(event: StartsAt) {
  return formatInMontreal(event, { month: "long" });
}

export function eventWeekday(event: StartsAt) {
  return formatInMontreal(event, { weekday: "short" });
}

export function eventMonthShort(event: StartsAt) {
  return formatInMontreal(event, { month: "short" });
}

export function eventDay(event: StartsAt) {
  return formatInMontreal(event, { day: "numeric" });
}
