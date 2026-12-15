import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { SongService } from '../../catalog/songs/song-service';
import { SongListenRequest } from '../../catalog/songs/models/song-listen-request';
import { Listen } from '../models/listen';

@Injectable({
  providedIn: 'root',
})
export class ListenService {
  constructor(
    private http: HttpClient,
    private songService: SongService,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  reportListen(songId: string, secPlayed: number): Observable<void> {
    const request: SongListenRequest = { secPlayed: secPlayed };
    return this.http.post<void>(`/songs/${songId}/listens`, request).pipe(
      tap(() => {
        this.songService.updateListens(songId, +1);
      }),
    );
  }

  getHistory(pageSize = 20, pageNumber = 1): Observable<PageResponse<Listen>> {
    const params = new HttpParams().set('pageSize', pageSize).set('pageNumber', pageNumber);

    return this.http
      .get<PageResponse<Listen>>('/listens', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('engagement.listens.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }
}
