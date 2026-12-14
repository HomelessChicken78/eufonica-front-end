export interface SongSearchFilters {
  title?: string | null;

  artistIds?: Set<string> | null;

  minDurationSec?: number | null;

  maxDurationSec?: number | null;

  artistOwnerName?: string | null;

  publishedDateAfter?: string | null;

  publishedDateBefore?: string | null;

  minListens?: number | null;

  maxListens?: number | null;

  minLikes?: number | null;

  maxLikes?: number | null;
}
