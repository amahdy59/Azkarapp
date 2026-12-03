import type { ReactNode } from "react";
import { coverArtwork } from "../learning/readerArtwork";
import { useReaderImage } from "../hooks/useReaderImage";

/** Decoration only: original titles, authors and notices remain selectable in the protected copy panel. */
export function BookCoverBackground({ bookId, children }: { bookId: string; children: ReactNode }) {
  const artwork = coverArtwork(bookId);
  const image = useReaderImage(artwork);
  if (!artwork) return children;
  return (
    <div className="learn-cover-artwork" data-cover-artwork={bookId}>
      {image?.url && <img src={image.url} alt="" width={artwork.width} height={artwork.height} aria-hidden="true" />}
      <div className="learn-cover-copy">{children}</div>
    </div>
  );
}
