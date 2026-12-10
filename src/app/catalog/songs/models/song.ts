export interface Song {
  id: string;
  title: string;
  durationSec: number;
  publishedDate: string;
  amountListens: number;
  amountLikes: number;
  artistOwnerId: string;
  creditedArtistsIds: Set<string>;
}
