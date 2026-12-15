import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { AlbumShort } from './models/album-short';
import { AlbumSummary } from './models/album-summary';
import { AlbumSearchFilters } from './models/album-search-filters';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import { AlbumCreationRequest } from './models/album-creation-request';
import { GeneralErrorResponse } from '../../core/models/general-error-response';
import { Album } from './models/album';

@Injectable({
  providedIn: 'root',
})
export class AlbumService {
  private readonly albumResults = signal<PageResponse<AlbumShort> | null>(null);
  readonly albumResults$ = this.albumResults.asReadonly();

  private readonly ownAlbumResults = signal<PageResponse<AlbumShort> | null>(null);
  readonly ownAlbumResults$ = this.ownAlbumResults.asReadonly();

  constructor(
    private http: HttpClient,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  search(
    filters: AlbumSearchFilters,
    artistName?: string | null,
    pageSize = 10,
    pageNumber = 1,
  ): Observable<PageResponse<AlbumShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);

    if (artistName) params.set('artistName', artistName);

    return this.http
      .get<PageResponse<AlbumShort>>('/albums', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((result) => this.albumResults.set(result)),
        catchError((err) => {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedSearch', {
              resource: this.translate.instant('catalog.albums.plural').toLowerCase(),
            }),
          );
          return throwError(() => err);
        }),
      );
  }

  searchOwn(
    filters: AlbumSearchFilters,
    pageSize = 10,
    pageNumber = 1,
    append = false,
  ): Observable<PageResponse<AlbumShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<AlbumShort>>('/albums/me', {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        tap((result) => {
          const current = this.ownAlbumResults();

          if (append && current) {
            this.ownAlbumResults.set({ ...result, content: [...current.content, ...result.content] });
          } else if (pageNumber === 1 && current) {
            const fetchedIds = new Set(result.content.map((a) => a.id));
            const missingLocal = current.content.filter((a) => !fetchedIds.has(a.id));
            this.ownAlbumResults.set({ ...result, content: [...missingLocal, ...result.content] });
          } else {
            this.ownAlbumResults.set(result);
          }
        }),
        catchError((err: HttpErrorResponse) => {
          const body: GeneralErrorResponse = err.error;

          if (err.status === 403 && body.reason === 'NOT_AN_ARTIST')
            this.toast.error(this.translate.instant('catalog.albums.publish.errorNotArtist'));
          else if (err.status === 403 && body.reason === 'NOT_AN_USER')
            this.toast.error(this.translate.instant('catalog.albums.publish.errorNotUser'));
          else
            this.toast.error(
              this.translate.instant('shared.errorMessages.unexpectedSearch', {
                resource: this.translate.instant('catalog.albums.plural').toLowerCase(),
              }),
            );
          return throwError(() => err);
        }),
      );
  }

  addOwnAlbum(album: AlbumShort): void {
    const current = this.ownAlbumResults();

    if (!current) {
      this.ownAlbumResults.set({
        content: [album],
        currentPage: 1,
        totalPages: 1,
        totalElements: 1,
        pageSize: 10,
      });
      return;
    }

    this.ownAlbumResults.set({
      ...current,
      content: [album, ...current.content],
    });
  }

  removeOwnAlbum(albumId: string): void {
    const current = this.ownAlbumResults();
    if (!current) return;

    this.ownAlbumResults.set({
      ...current,
      content: current.content.filter((album) => album.id !== albumId),
    });
  }

  findAlbum(albumId: string): Observable<Album> {
    return this.http.get<Album>(`/albums/${albumId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) {
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        } else if (err.status >= 400 && err.status < 500) {
          this.toast.error(
            this.translate.instant('shared.errorMessages.unexpectedFetch'),
          );
        }
        return throwError(() => err);
      }),
    );
  }

  addSongToAlbum(albumId: string, songId: string): Observable<AlbumSummary> {
    return this.http.put<AlbumSummary>(`/albums/${albumId}/songs/${songId}`, {}).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse = err.error;

        if (err.status === 403 && body.reason === 'NOT_RESOURCE_OWNER')
          this.toast.error(this.translate.instant('catalog.albums.addSongs.errorNotOwner'));
        else if (err.status === 404)
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        else if (err.status === 409 && body.reason === 'ALBUM_MISSING_COMMON_CREDITED_ARTIST')
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorMissingCommonCreditedArtist'),
          );
        else if (err.status < 500)
          this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));

        return throwError(() => err);
      }),
    );
  }

  removeSongFromAlbum(albumId: string, songId: string): Observable<void> {
    return this.http.delete<void>(`/albums/${albumId}/songs/${songId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse = err.error;

        if (err.status === 403 && body.reason === 'NOT_RESOURCE_OWNER')
          this.toast.error(this.translate.instant('catalog.albums.removeSongs.errorNotOwner'));
        else if (err.status === 404)
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        else if (err.status < 500)
          this.toast.error(this.translate.instant('catalog.albums.removeSongs.errorUnexpected'));

        return throwError(() => err);
      }),
    );
  }

  delete(albumId: string): Observable<void> {
    return this.http.delete<void>(`/albums/${albumId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse = err.error;

        if (err.status === 403 && body.reason === 'NOT_RESOURCE_OWNER')
          this.toast.error(this.translate.instant('catalog.albums.delete.errorNotOwner'));
        else if (err.status === 404)
          this.toast.error(this.translate.instant('shared.errorMessages.resourceNotFound'));
        else if (err.status < 500)
          this.toast.error(this.translate.instant('catalog.albums.delete.errorUnexpected'));

        return throwError(() => err);
      }),
    );
  }

  create(request: AlbumCreationRequest): Observable<AlbumSummary> {
    return this.http.post<AlbumSummary>(`/albums`, request).pipe(
      catchError((err: HttpErrorResponse) => {
        const body: GeneralErrorResponse = err.error;
        let handled = false;

        if (err.status === 403 && body.reason === 'NOT_AN_ARTIST')
          this.toast.error(this.translate.instant('catalog.albums.publish.errorNotArtist'));
        else if (err.status === 403 && body.reason === 'NOT_AN_USER')
          this.toast.error(this.translate.instant('catalog.albums.publish.errorNotUser'));
        else if (err.status === 404)
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorArtistOrSongNotFound'),
          );
        else if (err.status === 409 && body.reason === 'ALBUM_RELEASE_DATE_AFTER_PUBLICATION_DATE')
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorReleaseDateAfterPublicationDate'),
          );
        else if (err.status === 409 && body.reason === 'ARTIST_FOUNDED_AFTER_ALBUM_RELEASE') {
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorArtistFoundedAfterRelease'),
          );
        } else if (
          err.status === 409 &&
          body.reason === 'ARTIST_REGISTERED_AFTER_ALBUM_PUBLICATION'
        )
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorArtistRegisteredAfterPublication'),
          );
        else if (err.status === 409 && body.reason === 'ARTIST_FOUNDED_AFTER_ALBUM_PUBLICATION')
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorArtistFoundedAfterPublication'),
          );
        else if (err.status === 409 && body.reason === 'ALBUM_MISSING_COMMON_CREDITED_ARTIST')
          this.toast.error(
            this.translate.instant('catalog.albums.publish.errorMissingCommonCreditedArtist'),
          );
        else if (!handled && err.status < 500)
          this.toast.error(this.translate.instant('catalog.albums.publish.errorUnexpected'));

        return throwError(() => err);
      }),
    );
  }
}
