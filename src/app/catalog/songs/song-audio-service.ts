import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SongPresignedUrl } from './models/song-presigned-url';

@Injectable({
  providedIn: 'root',
})
export class SongAudioService {
  constructor(private http: HttpClient) {}

  getAudioUrl(songId: string): Observable<SongPresignedUrl> {
    return this.http.get<SongPresignedUrl>(`/songs/${songId}/audio-url`, {});
  }
}
