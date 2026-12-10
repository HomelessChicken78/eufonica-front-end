import { SongShort } from '../../catalog/songs/models/song-short';
import { PlaylistEntry } from '../../catalog/playlists/models/playlist-entry';

export interface QueueItem {
  song: SongShort;
  entry: PlaylistEntry | null;
}
