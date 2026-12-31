import { Loading, PeoplePlaceholder } from "../components/Loading";
import { useState } from "react";
import type { SpeakerData } from "../types/content";
import { ContentState } from "../components/ContentState";
import { ActionCard } from "../components/ActionCard";
import { PageHeader } from "../components/PageHeader";
import { Portrait } from "../components/Portrait";
import { SpeakerDialog } from "../components/SpeakerDialog";
import { useLineup } from "../hooks/useContent";

const byName = new Intl.Collator("en-CA", { sensitivity: "base" });

function surname(speaker: SpeakerData) {
  const preferred = speaker.sortSurname?.trim();
  if (preferred) return preferred;
  const name = speaker.name.trim().replace(/,?\s+(?:jr|sr|II|III|IV)\.?$/i, "");
  return name.split(/\s+/).pop() || name;
}

function compareSpeakers(a: SpeakerData, b: SpeakerData) {
  return byName.compare(surname(a), surname(b)) || byName.compare(a.name, b.name);
}

export function Speakers() {
  const { speakers: state, events, loading } = useLineup();
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState<SpeakerData | null>(null);
  const topics = [
    ...new Set(
      state.data.flatMap((speaker) => (speaker.topic ? [speaker.topic] : [])),
    ),
  ].sort();
  const filtered = state.data
    .filter(
      (speaker) =>
        (!topic || topic === speaker.topic) &&
        `${speaker.name} ${speaker.topic || ""} ${speaker.bio || ""}`
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
    )
    .sort(compareSpeakers);
  return (
    <div className="lad-container">
      <PageHeader
        title="Meet our speakers."
      >
        Researchers and practitioners who have shared their work with us.
      </PageHeader>
      <div className="lad-filters">
        <label className="lad-search">
          <span className="lad-sr-only">Search speakers</span>
          <input
            type="search"
            placeholder="Search speakers"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          <span className="lad-sr-only">Topic</span>
          <select
            disabled={state.loading}
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            <option value="">Topic: All</option>
            {topics.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <Loading loading={state.loading} label="Loading speakers" placeholder={<PeoplePlaceholder />}>
        <ContentState {...state} />
        <div className="lad-speaker-list">
          {filtered.map((speaker) => (
            <button
              className="lad-speaker-row"
              key={speaker.id}
              onClick={() => setSelected(speaker)}
            >
              <Portrait person={speaker} />
              <span>
                <strong>{speaker.name}</strong>
                {speaker.topic && (
                  <span className="lad-label">{speaker.topic}</span>
                )}
              </span>
              <span className="lad-row-action">View speaker</span>
            </button>
          ))}
        </div>
        {!state.error && !filtered.length && (
          <p className="lad-empty">
            {search || topic
              ? "No speakers match your search."
              : "Speaker profiles will appear here."}
          </p>
        )}
      </Loading>
      <ActionCard
        title="Have something to share?"
        text="Pitch a talk for a curious, non-specialist audience."
        to="/get-involved/speaker"
        action="Apply to speak"
      />
      <SpeakerDialog speaker={selected} events={events} loading={loading} onClose={() => setSelected(null)} />
    </div>
  );
}
