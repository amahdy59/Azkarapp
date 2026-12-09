import type { ReactNode } from "react";
import { coverArtwork } from "../learning/readerArtwork";
import { useReaderImage } from "../hooks/useReaderImage";

/** Decoration only: original titles, authors and notices remain selectable in the protected copy panel. */
export function BookCoverBackground({ bookId, children }: { bookId: string; children: ReactNode }) {
  const artwork = coverArtwork(bookId);
  const image = useReaderImage(artwork);
  return (
    <div
      className={artwork ? "learn-cover-artwork" : "learn-cover-artwork learn-cover-fallback"}
      data-cover-artwork={bookId}
    >
      {artwork && image?.url ? (
        <img src={image.url} alt="" width={artwork.width} height={artwork.height} aria-hidden="true" />
      ) : (
        <div className="learn-cover-emblem" aria-hidden="true" />
      )}
      <div className="learn-cover-copy">{children}</div>
    </div>
  );
}
