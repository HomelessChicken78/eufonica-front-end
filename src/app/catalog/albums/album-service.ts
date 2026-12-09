import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { PlaylistSearchFilters } from '../playlists/models/playlist-search-filters';
import { PlaylistSortOrder } from '../playlists/models/playlist-sort-order';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SongShort } from '../songs/models/song-short';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { AlbumShort } from './models/album-short';
import { AlbumSearchFilters } from './models/album-search-filters';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';

@Injectable({
  providedIn: 'root',
})
export class AlbumService {
  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  search(
    filters: AlbumSearchFilters,
    pageSize = 10,
    pageNumber = 1,
  ): Observable<PageResponse<AlbumShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<AlbumShort>>('/albums', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.albums').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }
}
