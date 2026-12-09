import { Injectable, signal } from '@angular/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { SongService } from '../songs/song-service';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private readonly likedSongIds = signal<Set<string>>(new Set());
  readonly likedSongIds$ = this.likedSongIds.asReadonly();

  constructor(
    private http: HttpClient,
    private songService: SongService,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  isSongLiked(songId: string): boolean {
    return this.likedSongIds().has(songId);
  }

  checkLikedSongs(songIds: string[]): Observable<string[]> {
    return this.http
      .post<string[]>('/songs/likes/check', songIds)
      .pipe(tap((likedIds) => this.likedSongIds.set(new Set(likedIds))));
  }

  toggleSongLike(songId: string): Observable<void> {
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
          this.toast.error(this.translate.instant('catalog.errorMessages.failedLike'));
          return throwError(() => err);
        }),
      );
  }

  private unlikeSong(songId: string): Observable<void> {
    return this.http.delete<void>(`/songs/${songId}/likes`).pipe(
      tap(() => {
        this.songService.updateLikes(songId, -1);
        const updated = new Set(this.likedSongIds());
        updated.delete(songId);
        this.likedSongIds.set(updated);
      }),
      catchError((err: HttpErrorResponse) => {
        this.toast.error(this.translate.instant('catalog.errorMessages.failedUnlike'));
        return throwError(() => err);
      }),
    );
  }
}
