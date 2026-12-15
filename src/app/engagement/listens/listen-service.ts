import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { SongListenRequest } from '../../catalog/songs/models/song-listen-request';
import { SongService } from '../../catalog/songs/song-service';

@Injectable({
  providedIn: 'root',
})
export class ListenService {
  constructor(
    private http: HttpClient,
    private songService: SongService
  ) {}

  reportListen(songId: string, secPlayed: number): Observable<void> {
    const request: SongListenRequest = {"secPlayed": secPlayed};
    return this.http.post<void>(`/songs/${songId}/listens`, request)
      .pipe(
        tap(() => {
          this.songService.updateListens(songId, +1);
        })
      );
  }
}
