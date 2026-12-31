import { LoadingText } from "../components/Loading";
import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ContentState } from "../components/ContentState";
import { NewsletterSignup } from "../components/NewsletterSignup";
import { PageHeader } from "../components/PageHeader";
import { PastTalks } from "../components/PastTalks";
import { UpcomingTalks } from "../components/UpcomingTalks";
import { topicCategories } from "../data/topicCategories";
import { useEvents, useLineup } from "../hooks/useContent";
import { eventYear } from "../lib/eventDates";
import {
  eventbriteUrl,
  filterEvents,
} from "../lib/siteContent";
import type { PublicEvent } from "../types/content";

const filterKeys = ["search", "topic", "category", "year"];

function Archive({
  events,
  loading,
  filtersUnavailable,
}: {
  events: PublicEvent[];
  loading: boolean;
  filtersUnavailable: boolean;
}) {
  const [params, setParams] = useSearchParams();
  const section = useRef<HTMLElement>(null);
  const search = params.get("search") || "";
  const topic = params.get("topic") || "";
  const year = params.get("year") || "";
  const category = params.get("category") || "";
  const oldest = params.get("sort") === "oldest";
  const filtering = filterKeys.some((key) => params.get(key));
  const arrivedFiltered = useRef(filtering);

  // Topic and speaker links land here with a filter set, so show its results first.
  useEffect(() => {
    if (loading || !arrivedFiltered.current) return;
    // A warm cache can render the archive before the layout resets the page scroll.
    const frame = requestAnimationFrame(() => {
      arrivedFiltered.current = false;
      section.current?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [loading]);

  function update(key: string, value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  const filtered = filterEvents(events, {
    upcoming: false,
    search,
    topic,
    category,
    year,
    oldest,
  });
  const years = [
    ...new Set(events.filter((event) => event.isPast).map(eventYear)),
  ]
    .sort()
    .reverse();

  return (
    <section
      ref={section}
      className="lad-band lad-band-continued"
      aria-labelledby="archive-title"
    >
      <div className="lad-section-heading">
        <h2 id="archive-title">Past talks</h2>
        <p role="status">
          {!loading &&
            `${filtered.length} ${filtered.length === 1 ? "talk" : "talks"}`}
        </p>
      </div>
      <div className="lad-filters">
        <input
          className="lad-search"
          type="search"
          aria-label="Search past talks"
          placeholder="Search talks, speakers or topics"
          value={search}
          onChange={(event) => update("search", event.target.value)}
        />
        <select
          aria-label="Topic category"
          value={category}
          onChange={(event) => update("category", event.target.value)}
        >
          <option value="">All categories</option>
          {topicCategories.map(({ value, title }) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </select>
        <select
          aria-label="Year"
          disabled={loading}
          value={year}
          onChange={(event) => update("year", event.target.value)}
        >
          <option value="">All years</option>
          {years.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          aria-label="Sort past talks"
          value={oldest ? "oldest" : ""}
          onChange={(event) => update("sort", event.target.value)}
        >
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      {filtersUnavailable && (
        <p role="status">
          Some speaker or topic filters are temporarily unavailable. You can
          still search by title.
        </p>
      )}
      {topic && (
        <p>
          Topic: {topic}{" "}
          <button className="lad-text-button" onClick={() => update("topic", "")}>
            Clear topic
          </button>
        </p>
      )}
      <PastTalks events={filtered} loading={loading} />
      {!loading && !filtered.length && (
        <div className="lad-empty">
          <h3>No matching talks.</h3>
          {filtering && (
            <button className="lad-text-button" onClick={() => setParams({})}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export function Events() {
  const state = useLineup();
  return (
    <>
      <div className="lad-container">
        <PageHeader title="What’s next">
          Pick a question and come along, with friends or on your own.
        </PageHeader>
        {state.stale && <ContentState {...state} />}
      </div>
      <UpcomingTalks state={state} events={state.upcoming} />
      {!state.error && (
        <Archive
          events={state.events}
          loading={state.loading}
          filtersUnavailable={state.filtersUnavailable}
        />
      )}
      <NewsletterSignup />
    </>
  );
}

export function EventDetail() {
  const { id } = useParams();
  const state = useEvents();
  const event = state.events.find((item) => item.id === id);
  const destination = !state.loading && !state.error && event ? eventbriteUrl(event.eventbriteUrl) : undefined;
  useEffect(() => {
    if (destination) window.location.replace(destination);
  }, [destination]);

  return (
    <div className="lad-container lad-section">
      <Link to="/events">← All events</Link>
      {state.loading && <LoadingText>Loading talk…</LoadingText>}
      {state.error && <ContentState {...state} />}
      {!state.loading && !state.error && (!event ? (
        <PageHeader title="Event not found.">
          This event may no longer be available. Explore the archive for other nights.
        </PageHeader>
      ) : destination ? (
        <p role="status">Taking you to Eventbrite. <a href={destination}>Continue to {event.title} on Eventbrite</a>.</p>
      ) : (
        <div role="status"><h1>{event.title}</h1><p>The Eventbrite link for this event is unavailable.</p></div>
      ))}
    </div>
  );
}
