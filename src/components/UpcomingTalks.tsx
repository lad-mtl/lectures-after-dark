import { Loading, LineupPlaceholder } from "./Loading";
import type { useLineup } from "../hooks/useContent";
import type { PublicEvent } from "../types/content";
import { eventDay, eventMonthShort, eventWeekday } from "../lib/eventDates";
import { isSoldOut, lineupDetails, lineupMonth } from "../lib/lineup";
import { eventbriteUrl } from "../lib/siteContent";
import { ContentState } from "./ContentState";
import { EventbriteCTA } from "./EventbriteCTA";
import { TalkArtwork } from "./TalkArtwork";

function TicketLink({ event }: { event: PublicEvent }) {
  const destination = eventbriteUrl(event.eventbriteUrl);
  if (!destination) return <span>Tickets coming soon</span>;
  const label = isSoldOut(event) ? "Sold out" : "Get tickets";
  return (
    <a
      className={isSoldOut(event) ? "lad-inline-link" : "lad-button"}
      href={destination}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label}: ${event.title}`}
    >
      {label}
    </a>
  );
}

interface TalkRowProps {
  event: PublicEvent;
  details: string;
  fallback: string;
}

function TalkRow({ event, details, fallback }: TalkRowProps) {
  return (
    <li className="lad-talk">
      <p className="lad-talk-date">
        {eventWeekday(event)}, {eventMonthShort(event)}
        <span>{eventDay(event)}</span>
      </p>
      <div>
        <h3>{event.title}</h3>
        <p className="lad-talk-speaker">
          <strong>
            {event.speakerNames?.length
              ? event.speakerNames.join(", ")
              : fallback}
          </strong>
          {event.speakerRole && <span>{event.speakerRole}</span>}
          {details && <span>{details}</span>}
        </p>
      </div>
      <TalkArtwork url={event.artworkUrl} />
      <TicketLink event={event} />
    </li>
  );
}

function Talks({
  state,
  events,
}: {
  state: ReturnType<typeof useLineup>;
  events: PublicEvent[];
}) {
  if (state.error) {
    return (
      <>
        <ContentState {...state} />
        <EventbriteCTA />
      </>
    );
  }
  if (!events.length) {
    return (
      <>
        <p className="lad-lead">
          The next lineup isn’t out yet. Join the newsletter and we’ll send it
          to you.
        </p>
        <a className="lad-inline-link" href="#newsletter">
          Get the newsletter
        </a>
      </>
    );
  }
  const { rowDetails } = lineupDetails(events);
  const fallback = state.filtersUnavailable
    ? "Speaker details temporarily unavailable"
    : "Speaker to be announced";
  return (
    <ol className="lad-talks">
      {events.map((event) => (
        <TalkRow key={event.id} event={event} details={rowDetails(event)} fallback={fallback} />
      ))}
    </ol>
  );
}

interface UpcomingTalksProps {
  state: ReturnType<typeof useLineup>;
  events: PublicEvent[];
  className?: string;
}

export function UpcomingTalks({
  state,
  events,
  className = "",
}: UpcomingTalksProps) {
  const month = lineupMonth(events);
  return (
    <section className={`lad-band ${className}`} id="lineup" aria-labelledby="lineup-title">
      <div className="lad-section-heading">
        <h2 id="lineup-title">{month ? `${month} lineup` : "Upcoming talks"}</h2>
        <p>{state.loading ? "Loading talks…" : lineupDetails(events).summary}</p>
      </div>
      <Loading loading={state.loading} label="Loading upcoming talks" placeholder={<LineupPlaceholder />}>
        <Talks state={state} events={events} />
      </Loading>
    </section>
  );
}
