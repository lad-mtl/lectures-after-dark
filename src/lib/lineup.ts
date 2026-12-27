import type { PublicEvent } from "../types/content";
import { eventMonth } from "./eventDates.ts";

function sharedValue(values: string[]) {
  return values.length > 1 && new Set(values).size === 1 ? values[0] : "";
}

const hasPrice = (label: string) => /\d/.test(label);

export const isSoldOut = (event: PublicEvent) => event.priceLabel === "Sold out";

export function lineupMonth(events: PublicEvent[]) {
  const months = new Set(events.map(eventMonth));
  return months.size === 1 ? [...months][0] : "";
}

/** Details that every talk shares go in the heading; the rest stay on each row. */
export function lineupDetails(events: PublicEvent[]) {
  const time = sharedValue(events.map((event) => event.timeLabel));
  const price = sharedValue(events.map((event) => event.priceLabel));
  const sharedPrice = hasPrice(price) ? price : "";
  return {
    summary: [
      time && `All talks start at ${time}.`,
      sharedPrice && `Tickets ${sharedPrice}.`,
    ]
      .filter(Boolean)
      .join(" "),
    rowDetails: (event: PublicEvent) =>
      [
        !time && event.timeLabel,
        !sharedPrice && hasPrice(event.priceLabel) && event.priceLabel,
      ]
        .filter(Boolean)
        .join(" · "),
  };
}
