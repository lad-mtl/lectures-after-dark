import type { PublicEvent } from "../types/content";
import { eventDate } from "../lib/eventDates";
import { eventbriteUrl } from "../lib/siteContent";

function PastTalk({ event }: { event: PublicEvent }) {
  const destination = eventbriteUrl(event.eventbriteUrl);
  return (
    <li>
      <span>{eventDate(event)}</span>
      <div>
        <h3>{event.title}</h3>
        {Boolean(event.speakerNames?.length) && (
          <p>{event.speakerNames?.join(", ")}</p>
        )}
      </div>
      {destination && (
        <a
          href={destination}
          target="_blank"
          rel="noreferrer"
          aria-label={`View on Eventbrite: ${event.title}`}
        >
          View on Eventbrite
        </a>
      )}
    </li>
  );
}

export function PastTalks({ events }: { events: PublicEvent[] }) {
  return (
    <ol className="lad-past-talks">
      {events.map((event) => (
        <PastTalk key={event.id} event={event} />
      ))}
    </ol>
  );
}
