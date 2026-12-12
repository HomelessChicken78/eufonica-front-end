import { ArtistRequest } from './artist-request';

export interface ArtistRequestResult {
  createdRequest: ArtistRequest;

  /**
   * True when the "new artist" request could not be created as submitted.
   * This happens if another request for the same artist name was approved in the meantime.
   * In this scenario, the original request is deleted and replaced with an "existing artist"
   * request (createdRequest above). The replacement retains the original requesting
   * user and timestamp. However, it now points to the newly created artist instead of
   * asking to create a new one.
   * False if the request was created exactly as submitted.
   */
  convertedToExistingArtist: boolean;
}
