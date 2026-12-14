import { ArtistShort } from '../../artists/models/artist-short';

export interface SongShort {
  id: string;

  title: string;

  durationSec: number;

  amountListens: number;

  amountLikes: number;

  artistOwnerId: string;

  creditedArtists: ArtistShort[];
}
