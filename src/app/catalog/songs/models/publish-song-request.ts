export interface PublishSongRequest {
  title: string;
  publishedDate: string;
  creditedArtists: Set<string>;
}
