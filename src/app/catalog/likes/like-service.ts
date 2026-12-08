import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  constructor(private http: HttpClient) {}

  checkLikedSongs(songIds: string[]): Observable<string[]> {
    return this.http.post<string[]>('/songs/likes/check', songIds);
  }
}
