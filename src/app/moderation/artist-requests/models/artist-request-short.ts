import { RequestStatus } from './request-status';

export interface ArtistRequestShort {
  id: string;

  status: RequestStatus;

  requestingUserId: string;

  requestedName?: string | null; // null or undefined if it's an existing-artist request

  requestedArtistId?: string | null; // null or undefined if it's a new-artist request
}
