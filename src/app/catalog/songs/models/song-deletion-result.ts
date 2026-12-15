import { AlbumRef } from '../../albums/models/album-ref';

export interface SongDeletionResult {
  idSong: string;

  /**
   * Albums deleted as a cascading side effect of the song deletion.
   * Undefined if confirmCascade was not passed as true. An empty array if
   * confirmCascade=true was passed but no album actually ended up emptied
   * (e.g. because the album's state changed since an earlier 409 response).
   */
  deletedAlbums?: AlbumRef[];
}
