import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SongListenRequest } from './models/song-listen-request';

@Injectable({
  providedIn: 'root',
})
export class ListenService {
  constructor(private http: HttpClient) {}

  reportListen(songId: string, secPlayed: number): Observable<void> {
    const request: SongListenRequest = {"secPlayed": secPlayed};
    return this.http.post<void>(`/songs/${songId}/listens`, request);
  }
}
