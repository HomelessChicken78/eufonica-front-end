export interface PlaylistSearchFilters {
  name?: string | null;

  minLikes?: number | null;

  maxLikes?: number | null;

  minNumberOfEntries?: number | null;

  maxNumberOfEntries?: number | null;

  showOnlyUnlisted?: boolean | null;

  creator?: string | null;
}
