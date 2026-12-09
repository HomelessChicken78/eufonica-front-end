import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { PlaylistSearchFilters } from './models/playlist-search-filters';
import { PlaylistSortOrder } from './models/playlist-sort-order';
import { PlaylistShort } from './models/playlist-short';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly playlistResults = signal<PageResponse<PlaylistShort> | null>(null);
  readonly playlistResults$ = this.playlistResults.asReadonly();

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
    return this.http
      .get<PageResponse<PlaylistShort>>('/playlists', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(tap((result) => this.playlistResults.set(result)));
  }

  updateLikes(playlistId: string, delta: number) {
    const current = this.playlistResults();
    if (!current) return;

    const updatedContent = current.content.map((playlist) =>
      playlist.id === playlistId ? { ...playlist, amountLikes: playlist.amountLikes + delta } : playlist,
    );

    this.playlistResults.set({ ...current, content: updatedContent });
  }
}

