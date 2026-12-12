import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, EMPTY, Observable, tap, throwError } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { PlaylistSearchFilters } from './models/playlist-search-filters';
import { PlaylistSortOrder } from './models/playlist-sort-order';
import { PlaylistShort } from './models/playlist-short';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import { Playlist } from './models/playlist';
import { Router } from '@angular/router';
import { PlaylistEntrySortOrder } from './models/playlist-entry-sort-order';
import { PlaylistEntryShort } from './models/playlist-entry-short';
import { PlaylistEntryRepositionResponse } from './models/playlist-entry-reposition-response';
import { PlaylistVisibility } from './models/playlist-visibility';
import { PlaylistCreateRequest } from './models/playlist-create-request';
import { PlaylistCreatedResponse } from './models/playlist-created-response';

@Injectable({
  providedIn: 'root',
})
export class PlaylistService {
  private readonly playlistResults = signal<PageResponse<PlaylistShort> | null>(null);
  readonly playlistResults$ = this.playlistResults.asReadonly();

  constructor(
    private http: HttpClient,
    private router: Router,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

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
      .pipe(
        tap((result) => this.playlistResults.set(result)),
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.playlists.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  find(
    playlistId: string,
    sorting: PlaylistEntrySortOrder = 'POSITION',
    pageSize: number = 50,
    pageNumber: number = 1,
  ): Observable<Playlist> {
    const params = new HttpParams()
      .set('sortOrder', sorting)
      .set('pageSize', pageSize)
      .set('pageNumber', pageNumber);

    return this.http.get<Playlist>(`/playlists/${playlistId}`, { params }).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.router.navigate(['/not-found']);
          return EMPTY;
        }
        return throwError(() => err);
      }),
    );
  }

  create(request: PlaylistCreateRequest): Observable<PlaylistCreatedResponse> {
    return this.http.post<PlaylistCreatedResponse>('/playlists', request).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status < 500)
          this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        return throwError(() => err);
      }),
    );
  }

  delete(playlistId: string): Observable<void> {
    return this.http.delete<void>(`/playlists/${playlistId}`);
  }

  addSongs(playlistId: string, songIds: string[]): Observable<PlaylistEntryShort[]> {
    return this.http
      .post<PlaylistEntryShort[]>(`/playlists/${playlistId}/entries`, { songIds })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 403)
            this.toast.error(this.translate.instant('catalog.playlists.addSongs.errorNotOwner'));
          else if (err.status < 500)
            this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
          return throwError(() => err);
        }),
      );
  }

  repositionEntry(
    playlistId: string,
    entryId: string,
    newRankOrder: number,
  ): Observable<PlaylistEntryRepositionResponse> {
    return this.http
      .patch<PlaylistEntryRepositionResponse>(
        `/playlists/${playlistId}/entries/${entryId}/rank`,
        { newRankOrder },
      )
      .pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 403)
            this.toast.error(this.translate.instant('catalog.playlists.reposition.errorNotOwner'));
          else if (err.status < 500)
            this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
          return throwError(() => err);
        }),
      );
  }

  removeEntry(playlistId: string, entryId: string): Observable<void> {
    return this.http.delete<void>(`/playlists/${playlistId}/entries/${entryId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403)
          this.toast.error(this.translate.instant('catalog.playlists.removeEntry.errorNotOwner'));
        else if (err.status < 500)
          this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        return throwError(() => err);
      }),
    );
  }

  rename(playlistId: string, newName: string): Observable<void> {
    return this.http.patch<void>(`/playlists/${playlistId}/name`, { newName }).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403)
          this.toast.error(this.translate.instant('catalog.playlists.edit.errorNotOwner'));
        else if (err.status < 500)
          this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        return throwError(() => err);
      }),
    );
  }

  setVisibility(playlistId: string, newVisibility: PlaylistVisibility): Observable<void> {
    return this.http.patch<void>(`/playlists/${playlistId}/visibility`, { newVisibility }).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403)
          this.toast.error(this.translate.instant('catalog.playlists.edit.errorNotOwner'));
        else if (err.status < 500)
          this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        return throwError(() => err);
      }),
    );
  }

  updateLikes(playlistId: string, delta: number) {
    const current = this.playlistResults();
    if (!current) return;

    const updatedContent = current.content.map((playlist) =>
      playlist.id === playlistId
        ? { ...playlist, amountLikes: playlist.amountLikes + delta }
        : playlist,
    );

    this.playlistResults.set({ ...current, content: updatedContent });
  }
}
