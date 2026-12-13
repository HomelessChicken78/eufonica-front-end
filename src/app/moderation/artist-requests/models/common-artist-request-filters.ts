import { RequestStatus } from './request-status';

export interface CommonArtistRequestFilters {
  status?: RequestStatus | null;
  since?: string | null; // Midnight of the given date
}
