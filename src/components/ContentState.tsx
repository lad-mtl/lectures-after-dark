export function ContentState({
  loading,
  error,
  stale,
  retry,
}: {
  loading: boolean;
  error: boolean;
  stale?: boolean;
  retry: () => void;
}) {
  if (loading) return null;
  if (error)
    return (
      <div className="lad-status" role="alert">
        <p>Content is temporarily unavailable. Please try again.</p>
        <button
          className="lad-text-button"
          type="button"
          onClick={retry}
        >
          Retry
        </button>
      </div>
    );
  if (stale)
    return (
      <p className="lad-status" role="status">
        We could not refresh these listings. Showing cached content; event
        availability may have changed.
      </p>
    );
  return null;
}
