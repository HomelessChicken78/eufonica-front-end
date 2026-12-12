import { RequestStatus } from './request-status';

export interface ArtistRequest {
  id: string;

  status: RequestStatus;

  timestamp: string;

  requestedName?: string | null; // null or undefined if it's an existing-artist request

  requestedFoundationDate?: string | null; // null or undefined if it's an existing-artist request

  requestingUserId: string;

  requestedArtistId?: string | null; // null or undefined if it's a new-artist request
}
