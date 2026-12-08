import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private readonly likedSongIds = signal<Set<string>>(new Set());
  readonly likedSongIds$ = this.likedSongIds.asReadonly();

  constructor(private http: HttpClient) {}

  isSongLiked(songId: string): boolean {
    return this.likedSongIds().has(songId);
  }

  checkLikedSongs(songIds: string[]): Observable<string[]> {
    return this.http
      .post<string[]>('/songs/likes/check', songIds)
      .pipe(tap((likedIds) => this.likedSongIds.set(new Set(likedIds))));
  }
}
