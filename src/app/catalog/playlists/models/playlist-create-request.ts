import { PlaylistVisibility } from './playlist-visibility';

export interface PlaylistCreateRequest {
  name: string;
  visibility: PlaylistVisibility;
  songIds?: string[];
}
