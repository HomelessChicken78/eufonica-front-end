import { PlaylistVisibility } from './playlist-visibility';
import { PageResponse } from '../../../core/models/page-response';
import { PlaylistEntry } from './playlist-entry';

export interface Playlist {
  id: string;
  name: string;
  creationTimestamp: string;
  visibility: PlaylistVisibility;
  amountLikes: number;
  creatorId: string;
  totalDurationSec: number;
  playlistEntries: PageResponse<PlaylistEntry>;
}
