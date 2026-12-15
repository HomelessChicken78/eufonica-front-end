import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, throwError, Observable, tap } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SongShort } from './models/song-short';
import { SongSearchFilters } from './models/song-search-filters';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { SongSortOrder } from './models/song-sort-order';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { Song } from './models/song';
import { PublishSongRequest } from './models/publish-song-request';
import { GeneralErrorResponse } from '../../core/models/general-error-response';
import { SongDeletionResult } from './models/song-deletion-result';

@Injectable({
  providedIn: 'root',
})
export class SongService {
  private readonly songResults = signal<PageResponse<SongShort> | null>(null);
  readonly songResults$ = this.songResults.asReadonly();

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  search(
    filters: SongSearchFilters,
    sorting: SongSortOrder = 'AMOUNT_LISTENS_DESC',
    pageSize = 10,
    pageNumber = 1,
  ): Observable<PageResponse<SongShort>> {
    const params = toHttpParams(filters)
      .set('sortOrder', sorting)
      .set('pageSize', pageSize)
      .set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<SongShort>>('/songs', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((response) => this.songResults.set(response)),
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.songs.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  updateLikes(songId: string, delta: number) {
    const current = this.songResults();
    if (!current) return;

    const updatedContent = current.content.map((song) =>
      song.id === songId ? { ...song, amountLikes: song.amountLikes + delta } : song,
    );

    this.songResults.set({ ...current, content: updatedContent });
  }

  updateListens(songId: string, delta: number) {
    const current = this.songResults();
    if (!current) return;

    const updatedContent = current.content.map((song) =>
      song.id === songId ? { ...song, amountListens: song.amountListens + delta } : song,
    );

    this.songResults.set({ ...current, content: updatedContent });
  }

  removeFromResults(songId: string) {
    const current = this.songResults();
    if (!current) return;

    this.songResults.set({
      ...current,
      content: current.content.filter((song) => song.id !== songId),
    });
  }

  findSong(songId: string): Observable<Song> {
    return this.http.get<Song>(`/songs/${songId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        } else if (err.status >= 400 && err.status < 500) {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedFetch', {
              resource: this.translate.instant('catalog.songs.singular').toLowerCase(),
            }),
          );
        }
        return throwError(() => err);
      }),
    );
  }

  publishSong(request: PublishSongRequest, audio: File): Observable<Song> {
    const formData = new FormData();
    const creationRequestBlob = new Blob([JSON.stringify(request)], { type: 'application/json' });
    formData.append('creationRequest', creationRequestBlob);
    formData.append('audioFile', audio);

    return this.http.post<Song>(`/songs`, formData).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse | null = err.error;

        switch (body?.reason) {
          case 'MISSING_AUDIO_FILE':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.missingAudioFile'),
            );
            break;

          case 'MISSING_MIME_TYPE':
          case 'MIME_NOT_ALLOWED':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.mimeNotAllowed'),
            );
            break;

          case 'NOT_AN_ARTIST':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.notAnArtist'),
            );
            break;

          case 'RESOURCE_NOT_FOUND':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.creditedArtistNotFound'),
            );
            break;

          case 'SONG_NAME_ALREADY_EXISTS_FOR_ARTIST':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.nameAlreadyExists'),
            );
            break;

          case 'INVALID_CREDITED_ARTIST_FOUNDATION_DATE':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.invalidFoundationDate'),
            );
            break;

          case 'AUDIO_FILE_TOO_LARGE':
            this.toast.error(
              this.translate.instant('catalog.songs.publish.errorMessages.audioFileTooLarge'),
            );
            break;

          default:
            if (err.status < 500)
              this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        }

        return throwError(() => err);
      }),
    );
  }

  delete(songId: string, confirmCascade = false): Observable<SongDeletionResult> {
    const params = new HttpParams().set('confirmCascade', confirmCascade);

    return this.http
      .delete<SongDeletionResult>(`/songs/${songId}`, {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          const body: GeneralErrorResponse | null = err.error;

          if (body?.reason === 'ALBUM_EMPTY_AFTER_SONG_DELETION') return throwError(() => err);

          if (err.status === 403)
            this.toast.error(this.translate.instant('catalog.songs.delete.errorNotOwner'));
          else if (err.status === 404)
            this.toast.error(this.translate.instant('catalog.songs.delete.errorNotFound'));
          else if (err.status < 500)
            this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
          return throwError(() => err);
        }),
      );
  }

  toShort(song: Song): SongShort {
    return {
      id: song.id,
      title: song.title,
      durationSec: song.durationSec,
      amountListens: song.amountListens,
      amountLikes: song.amountLikes,
      artistOwnerId: song.artistOwnerId,
      // Song (full model) only has creditedArtistsIds, not the resolved ArtistShort objects.
      // Left empty here since nothing currently reading a SongShort built this way needs it.
      creditedArtists: [],
    };
  }
}
