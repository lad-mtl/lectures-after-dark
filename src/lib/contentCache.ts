import type { PublicEvent, SpeakerData, TeamMemberData, TopicData } from "../types/content";

const FRESH_MS = 60_000;

interface ContentState<T> {
  data: T[];
  loading: boolean;
  error: boolean;
  stale: boolean;
  fetchedAt: string | null;
}

export type ContentCache<T> = ReturnType<typeof createContentCache<T>>;

export function createContentCache<T>(resource: string) {
  const listeners = new Set<() => void>();
  let state: ContentState<T> = {
    data: [], loading: true, error: false, stale: false, fetchedAt: null,
  };
  let freshUntil = 0;
  let fetching = false;

  function publish(next: ContentState<T>) {
    state = next;
    listeners.forEach(listener => listener());
  }

  async function refresh() {
    if (fetching) return;
    fetching = true;
    if (state.error) publish({ ...state, loading: true, error: false });
    try {
      const response = await fetch(`/api/content/${resource}`, {
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error("Content is temporarily unavailable.");
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid content response.");
      const stale = response.headers.get("x-content-source") === "stale-cache";
      freshUntil = stale ? 0 : Date.now() + FRESH_MS;
      publish({
        data, loading: false, error: false, stale,
        fetchedAt: response.headers.get("x-content-fetched-at"),
      });
    } catch {
      if (state.loading) publish({ ...state, loading: false, error: true });
      else publish({ ...state, stale: true });
    } finally {
      fetching = false;
    }
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      // Let requests finish across route changes so the next page can share them.
      if (Date.now() >= freshUntil) void refresh();
      return () => listeners.delete(listener);
    },
    retry: refresh,
  };
}

export const content = {
  events: createContentCache<PublicEvent>("events"),
  speakers: createContentCache<SpeakerData>("speakers"),
  topics: createContentCache<TopicData>("topics"),
  team: createContentCache<TeamMemberData>("team-members"),
};
