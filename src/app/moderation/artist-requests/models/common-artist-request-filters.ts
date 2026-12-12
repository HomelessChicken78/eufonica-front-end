import { RequestStatus } from './request-status';

export interface CommonArtistRequestFilters {
  status: RequestStatus;
  since: string; // Midnight of the given date
}
