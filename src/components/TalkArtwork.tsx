import { safeUrl } from "../lib/siteContent";

export function TalkArtwork({ url }: { url?: string | null }) {
  const src = safeUrl(url);
  if (!src) {
    return (
      <span className="lad-talk-art lad-talk-art-fallback" aria-hidden="true">
        *
      </span>
    );
  }
  return (
    <img className="lad-talk-art" src={src} alt="" width={132} height={112} loading="lazy" />
  );
}
