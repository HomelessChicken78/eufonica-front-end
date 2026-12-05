import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SongSearchFilters } from '../songs/models/song-search-filters';
import { SongSortOrder } from '../songs/models/song-sort-order';
import { Observable } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SongShort } from '../songs/models/song-short';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { PlaylistSearchFilters } from './models/playlist-search-filters';
import { PlaylistSortOrder } from './models/playlist-sort-order';
import { PlaylistShort } from './models/playlist-short';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  constructor(private http: HttpClient) {}

  search(
    filters: PlaylistSearchFilters,
    sorting: PlaylistSortOrder = 'LIKES_DESC',
    pageSize = 10,
    pageNumber = 1,
  ): Observable<PageResponse<PlaylistShort>> {
    const params = toHttpParams(filters)
      .set('sortOrder', sorting)
      .set('pageSize', pageSize)
      .set('pageNumber', pageNumber);
    return this.http.get<PageResponse<PlaylistShort>>('/playlists', { params });
  }
}

