import { Injectable, signal } from '@angular/core';
import { CommonArtistRequestFilters } from './models/common-artist-request-filters';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { ArtistRequestShort } from './models/artist-request-short';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { PageResponse } from '../../core/models/page-response';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { ArtistRequest } from './models/artist-request';
import { ArtistRequestResult } from './models/artist-request-result';
import { EvaluateArtistRequest } from './models/evaluate-artist-request';
import { GeneralErrorResponse } from '../../core/models/general-error-response';
import { SendNewArtistRequest } from './models/send-new-artist-request';
import { SendExistingArtistRequest } from './models/send-existing-artist-request';
import { RequestStatus } from './models/request-status';

@Injectable({
  providedIn: 'root',
})
export class ArtistRequestsService {
  private readonly artistRequestResults = signal<PageResponse<ArtistRequestShort> | null>(null);
  readonly artistRequestResults$ = this.artistRequestResults.asReadonly();

  private readonly ownArtistRequestResults = signal<PageResponse<ArtistRequestShort> | null>(null);
  readonly ownArtistRequestResults$ = this.ownArtistRequestResults.asReadonly();

  constructor(
    private http: HttpClient,
    private toast: NgxMatToastService,
    private translate: TranslateService,
  ) {}

  search(
    filters: CommonArtistRequestFilters,
    requestingUserId?: string | null,
    pageNumber = 1,
    pageSize = 50,
  ): Observable<PageResponse<ArtistRequestShort>> {
    const params = toHttpParams(filters)
      .set('pageSize', pageSize)
      .set('pageNumber', pageNumber);
    if (requestingUserId)
      params.set('requestingUserId', requestingUserId);

    return this.http
      .get<PageResponse<ArtistRequestShort>>('/artists/requests', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((result) => this.artistRequestResults.set(result)),
        catchError((err: HttpErrorResponse) => {
          switch (err.status) {
            case 403:
              this.toast.error(
                this.translate.instant('moderation.artistRequests.search.errorNotAdmin'),
              );
              break;
            default:
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: this.translate.instant('moderation.artistRequests.plural').toLowerCase(),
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
        tap((result) => this.ownArtistRequestResults.set(result)),
        catchError((err: HttpErrorResponse) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('moderation.artistRequests.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  hasStatus(status: RequestStatus): Observable<boolean> {
    return this.http.get<boolean>(`/artists/requests/me/status/${status}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status >= 400 && err.status < 500) {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpected', {
              resource: this.translate.instant('catalog.artistRequests.singular').toLowerCase(),
            }),
          );
        }
        return throwError(() => err);
      })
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

  evaluate(requestId: string, isAccepted: boolean): Observable<ArtistRequestResult> {
    const request: EvaluateArtistRequest = { accepted: isAccepted };
    return this.http
      .patch<ArtistRequestResult>(`/artists/requests/${requestId}/evaluate`, request)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          switch (err.status) {
            case 403:
              this.toast.error(
                this.translate.instant('moderation.artistRequests.search.errorNotAdmin'),
              );
              break;
            case 404:
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedFetch', {
                  resource: this.translate.instant('catalog.artistRequests.singular').toLowerCase(),
                }),
              );
              break;
            case 409:
              const body: GeneralErrorResponse = err.error;

              if (body.reason === 'REQUEST_ALREADY_EVALUATED')
                this.toast.error(
                  this.translate.instant(
                    'moderation.artistRequests.evaluate.errorAlreadyEvaluated',
                  ),
                );
              else if (body.reason === 'SELF_EVALUATION_NOT_ALLOWED')
                this.toast.error(
                  this.translate.instant('moderation.artistRequests.evaluate.errorSelfEvaluation'),
                );
              else
                this.toast.error(
                  this.translate.instant('moderation.artistRequests.evaluate.errorUnexpected'),
                );

              break;
            default:
              this.toast.error(
                this.translate.instant('moderation.artistRequests.evaluate.errorUnexpected'),
              );
              break;
          }
          return throwError(() => err);
        }),
      );
  }

  sendNewArtistRequest(request: SendNewArtistRequest): Observable<ArtistRequest> {
    return this.http.post<ArtistRequest>(`/artists/requests/new-artist`, request).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse | null = err.error;

        switch (body?.reason) {
          case 'ALREADY_AN_ARTIST':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorAlreadyAnArtist'),
            );
            break;

          case 'ARTIST_REQUEST_ALREADY_PENDING':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorAlreadyPending'),
            );
            break;

          default:
            if (err.status < 500)
              this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        }

        return throwError(() => err);
      }),
    );
  }

  sendExistingArtistRequest(request: SendExistingArtistRequest): Observable<ArtistRequest> {
    return this.http.post<ArtistRequest>(`/artists/requests/existing-artist`, request).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse | null = err.error;

        switch (body?.reason) {
          case 'RESOURCE_NOT_FOUND':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorArtistNotFound'),
            );
            break;

          case 'ALREADY_AN_ARTIST':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorAlreadyAnArtist'),
            );
            break;

          case 'ARTIST_REQUEST_ALREADY_PENDING':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorAlreadyPending'),
            );
            break;

          case 'ARTIST_REGISTERED_AFTER_REQUEST':
            this.toast.error(
              this.translate.instant('moderation.artistRequests.send.errorRegisteredAfterRequest'),
            );
            break;

          default:
            if (err.status < 500)
              this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
        }

        return throwError(() => err);
      }),
    );
  }
}
