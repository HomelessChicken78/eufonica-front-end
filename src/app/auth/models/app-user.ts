import { ArtistShort } from '../../catalog/artists/models/artist-short';

export interface AppUser {
  id: string;

  displayName: string;

  firstName: string;

  middleName: string;

  lastName: string;

  registrationTimestamp: string;

  affiliatedArtist: ArtistShort | null;
}
