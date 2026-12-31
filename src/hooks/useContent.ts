import { useMemo, useSyncExternalStore } from "react";
import { content, type ContentCache } from "../lib/contentCache";
import { refreshEventDates } from "../lib/eventDates.ts";
import { archiveEvents, filterEvents } from "../lib/siteContent";

export function useContent<T>(cache: ContentCache<T>) {
  const state = useSyncExternalStore(cache.subscribe, cache.getSnapshot);
  return { ...state, retry: cache.retry };
}

export function useEvents() {
  const { data, ...state } = useContent(content.events);
  const events = useMemo(() => refreshEventDates(data), [data]);
  return { events, ...state };
}

export function useLineup() {
  const state = useEvents();
  const speakers = useContent(content.speakers);
  const topics = useContent(content.topics);
  const events = archiveEvents(state.events, speakers.data, topics.data);
  const upcoming = filterEvents(events, {
    upcoming: true,
    search: "",
    topic: "",
    year: "",
  });
  return {
    ...state,
    events,
    upcoming,
    speakers,
    loading: state.loading || (!state.error && (speakers.loading || topics.loading)),
    filtersUnavailable: speakers.error || topics.error,
  };
}
