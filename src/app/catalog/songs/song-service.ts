import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { catchError, throwError, Observable, tap } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SongShort } from './models/song-short';
import { SongSearchFilters } from './models/song-search-filters';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { SongSortOrder } from './models/song-sort-order';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root',
})
export class SongService {
  private readonly songResults = signal<PageResponse<SongShort> | null>(null);
  readonly songResults$ = this.songResults.asReadonly();

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private toast: NgxMatToastService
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
          this.toast.error(this.translate.instant(
            'shared.errorMessages.unexpectedSearch',
            { "resource": this.translate.instant('catalog.songs.plural').toLowerCase() }
          ));
          return throwError(() => err)
        })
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
}
