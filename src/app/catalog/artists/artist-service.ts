import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { ArtistSearchFilters } from './models/artist-search-filters';
import { ArtistShort } from './models/artist-short';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import { ArtistFull } from './models/artist-full';

@Injectable({
  providedIn: 'root',
})
export class ArtistService {
  private readonly artistResults = signal<PageResponse<ArtistShort> | null>(null);
  readonly artistResults$ = this.artistResults.asReadonly();

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  search(
    filters: ArtistSearchFilters,
    pageSize = 10,
    pageNumber = 1,
  ): Observable<PageResponse<ArtistShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<ArtistShort>>('/artists', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((result) => this.artistResults.set(result)),
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.artists.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  getArtistById(artistId: string): Observable<ArtistFull> {
    return this.http.get<ArtistFull>(`/artists/${artistId}`);
  }
}
