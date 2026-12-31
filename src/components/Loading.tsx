import { useState, type ReactNode } from "react";

interface LoadingProps {
  loading: boolean;
  label: string;
  placeholder: ReactNode;
  children: ReactNode;
}

export function Loading({ loading, label, placeholder, children }: LoadingProps) {
  const [showPlaceholder, setShowPlaceholder] = useState(loading);
  if (loading && !showPlaceholder) setShowPlaceholder(true);

  return (
    <div className="lad-loading">
      {loading && <span className="lad-sr-only" role="status">{label}</span>}
      {showPlaceholder && (
        <div
          aria-hidden="true"
          className={loading ? "lad-placeholder" : "lad-placeholder lad-leaving"}
          onAnimationEnd={(event) => {
            if (!loading && event.target === event.currentTarget) setShowPlaceholder(false);
          }}
        >
          {placeholder}
        </div>
      )}
      {!loading && <div className={showPlaceholder ? "lad-entering" : undefined}>{children}</div>}
    </div>
  );
}

export function LoadingText({ children }: { children: ReactNode }) {
  return <span className="lad-loading-text" role="status">{children}</span>;
}

function TextLines() {
  return (
    <div className="lad-lines">
      <span className="lad-block lad-wrap-block" />
      <span className="lad-block" />
      <span className="lad-block" />
    </div>
  );
}

export function LineupPlaceholder() {
  return (
    <ol className="lad-talks">
      {Array.from({ length: 5 }, (_, index) => (
        <li className="lad-talk" key={index}>
          <span className="lad-block lad-date-block" />
          <TextLines />
          <span className="lad-talk-art lad-talk-art-fallback">*</span>
          <span className="lad-block lad-ticket-block" />
        </li>
      ))}
    </ol>
  );
}

export function PastPlaceholder({ count }: { count: number }) {
  return (
    <ol className="lad-past-talks">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <span className="lad-block lad-short-block" />
          <TextLines />
          <span className="lad-block lad-short-block" />
        </li>
      ))}
    </ol>
  );
}

export function PeoplePlaceholder({ team = false }: { team?: boolean }) {
  return (
    <div className={team ? "lad-team" : "lad-speaker-list"}>
      {Array.from({ length: team ? 2 : 5 }, (_, index) => (
        <article className={team ? undefined : "lad-speaker-row"} key={index}>
          <span className="lad-portrait lad-block" />
          <div className="lad-person-copy">
            <TextLines />
            {team && <span className="lad-block lad-bio-block" />}
          </div>
        </article>
      ))}
    </div>
  );
}
