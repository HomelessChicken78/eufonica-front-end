export interface PlaylistEntry {
  id: string;
  rankOrder: number;
  songId: string | null; // Null when it references a song that doesn't exist
  title: string | null; // Null when it references a song that doesn't exist
  artistOwnerName: string | null; // Null when it references a song that doesn't exist
  songDurationSec: number;
}
