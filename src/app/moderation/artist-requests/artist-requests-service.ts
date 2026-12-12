import { Injectable } from '@angular/core';
import { CommonArtistRequestFilters } from './models/common-artist-request-filters';
import { catchError, Observable, throwError } from 'rxjs';
import { ArtistRequestShort } from './models/artist-request-short';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { PageResponse } from '../../core/models/page-response';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { ArtistRequest } from './models/artist-request';

@Injectable({
  providedIn: 'root',
})
export class ArtistRequestsService {
  constructor(
    private http: HttpClient,
    private toast: NgxMatToastService,
    private translate: TranslateService,
  ) {}

  search(
    filters: CommonArtistRequestFilters,
    requestingUserId: string,
    pageNumber = 1,
    pageSize = 50,
  ): Observable<PageResponse<ArtistRequestShort>> {
    const params = toHttpParams(filters)
      .set('requestingUserId', requestingUserId)
      .set('pageSize', pageSize)
      .set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<ArtistRequestShort>>('/artists/requests', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          switch (err.status) {
            case 403:
              this.toast.error(
                this.translate.instant('moderation.artistRequests.search.errorNotOwner'),
              );
              break;
            default:
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: this.translate.instant('catalog.albums.plural').toLowerCase(),
                }),
              );
              break;
          }
          return throwError(() => err);
        }),
      );
  }

  searchOwn(
    filters: CommonArtistRequestFilters,
    pageNumber = 1,
    pageSize = 50,
  ): Observable<PageResponse<ArtistRequestShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<ArtistRequestShort>>('/artists/requests/me', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.albums.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  find(requestId: string): Observable<ArtistRequest> {
    return this.http.get<ArtistRequest>(`/artists/requests/${requestId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        } else if (err.status >= 400 && err.status < 500) {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedFetch', {
              resource: this.translate.instant('catalog.artistRequests.singular').toLowerCase(),
            }),
          );
        }
        return throwError(() => err);
      }),
    );
  }
}
