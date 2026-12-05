import { PlaylistVisibility } from './playlist-visibility';

export interface PlaylistShort {
  id: string;

  name: string;

  visibility: PlaylistVisibility;

  amountLikes: number;

  numberOfEntries: number;

  creatorId: string;
}
