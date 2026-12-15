import { GeneralErrorResponse } from '../../../core/models/general-error-response';
import { AlbumRef } from '../../albums/models/album-ref';

export interface SongDeletionCascadeResponse extends GeneralErrorResponse {
  albumsAtRisk: AlbumRef[];
}
