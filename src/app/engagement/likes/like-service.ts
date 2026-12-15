import { Injectable, signal } from '@angular/core';
import { catchError, EMPTY, Observable, tap, throwError } from 'rxjs';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { SongService } from '../../catalog/songs/song-service';
import { PlaylistService } from '../../catalog/playlists/playlist-service';
import { Auth } from '../../auth/auth';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private readonly likedSongIds = signal<Set<string>>(new Set());
  readonly likedSongIds$ = this.likedSongIds.asReadonly();

  private readonly likedPlaylistIds = signal<Set<string>>(new Set());
  readonly likedPlaylistIds$ = this.likedPlaylistIds.asReadonly();

  constructor(
    private http: HttpClient,
    private songService: SongService,
    private playlistService: PlaylistService,
    private auth: Auth,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  isSongLiked(songId: string): boolean {
    return this.likedSongIds().has(songId);
  }

  checkLikedSongs(songIds: string[]): Observable<string[]> {
    return this.http
      .post<string[]>('/songs/likes/check', songIds, {
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((likedIds) => this.likedSongIds.set(new Set(likedIds))),
        // A song just created may not be in engagement-service's projection
        catchError(() => EMPTY),
      );
  }

  toggleSongLike(songId: string): Observable<void> {
    if (!this.auth.isLoggedIn()) return EMPTY;

    return this.isSongLiked(songId) ? this.unlikeSong(songId) : this.likeSong(songId);
  }

  private likeSong(songId: string): Observable<void> {
    return this.http
      .put<void>(
        `/songs/${songId}/likes`,
        {},
        { context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true) },
      )
      .pipe(
        tap(() => {
          this.songService.updateLikes(songId, +1);
          const updated = new Set(this.likedSongIds());
          updated.add(songId);
          this.likedSongIds.set(updated);
        }),
        catchError((err: HttpErrorResponse) => {
          this.toast.error(this.translate.instant('engagement.likes.errorMessages.failedLike'));
          return throwError(() => err);
        }),
      );
  }

  private unlikeSong(songId: string): Observable<void> {
    return this.http
      .delete<void>(`/songs/${songId}/likes`, {
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap(() => {
          this.songService.updateLikes(songId, -1);
          const updated = new Set(this.likedSongIds());
          updated.delete(songId);
          this.likedSongIds.set(updated);
        }),
        catchError((err: HttpErrorResponse) => {
          this.toast.error(this.translate.instant('engagement.likes.errorMessages.failedUnlike'));
          return throwError(() => err);
        }),
      );
  }

  isPlaylistLiked(playlistId: string): boolean {
    return this.likedPlaylistIds().has(playlistId);
  }

  checkLikedPlaylists(playlistIds: string[]): Observable<string[]> {
    return this.http
      .post<string[]>('/playlists/likes/check', playlistIds)
      .pipe(tap((likedIds) => this.likedPlaylistIds.set(new Set(likedIds))));
  }

  togglePlaylistLike(playlistId: string): Observable<void> {
    return this.isPlaylistLiked(playlistId)
      ? this.unlikePlaylist(playlistId)
      : this.likePlaylist(playlistId);
  }

  private likePlaylist(playlistId: string): Observable<void> {
    return this.http
      .put<void>(
        `/playlists/${playlistId}/likes`,
        {},
        { context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true) },
      )
      .pipe(
        tap(() => {
          this.playlistService.updateLikes(playlistId, +1);
          const updated = new Set(this.likedPlaylistIds());
          updated.add(playlistId);
          this.likedPlaylistIds.set(updated);
        }),
        catchError((err: HttpErrorResponse) => {
          this.toast.error(this.translate.instant('engagement.likes.errorMessages.failedLike'));
          return throwError(() => err);
        }),
      );
  }

  private unlikePlaylist(playlistId: string): Observable<void> {
    return this.http
      .delete<void>(`/playlists/${playlistId}/likes`, {
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap(() => {
          this.playlistService.updateLikes(playlistId, -1);
          const updated = new Set(this.likedPlaylistIds());
          updated.delete(playlistId);
          this.likedPlaylistIds.set(updated);
        }),
        catchError((err: HttpErrorResponse) => {
          this.toast.error(this.translate.instant('engagement.likes.errorMessages.failedUnlike'));
          return throwError(() => err);
        }),
      );
  }
}
