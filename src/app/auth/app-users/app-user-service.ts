import { Injectable } from '@angular/core';
import { AppUserFilters } from './models/app-user-filters';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { PageResponse } from '../../core/models/page-response';
import { AppUserShort } from './models/app-user-short';
import { toHttpParams } from '../../shared/utils/http-params.util';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { AppUser } from '../models/app-user';

@Injectable({
  providedIn: 'root',
})
export class AppUserService {
  constructor(
    private toast: NgxMatToastService,
    private translate: TranslateService,
    private http: HttpClient,
  ) {}

  search(
    filters: AppUserFilters,
    pageNumber: number = 1,
    pageSize: number = 50,
  ): Observable<PageResponse<AppUserShort>> {
    const params = toHttpParams(filters).set('pageSize', pageSize).set('pageNumber', pageNumber);
    return this.http
      .get<PageResponse<AppUserShort>>(`/users`, {
        params,
        context: new HttpContext().set(SKIP_ERROR_INTERCEPTOR, true),
      })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 403)
            this.toast.error(this.translate.instant('auth.users.search.errorNotAdmin'));
          else
            this.toast.error(
              this.translate.instant('shared.errorMessages.unexpectedSearch', {
                resource: this.translate.instant('catalog.playlists.plural').toLowerCase(),
              }),
            );
          return throwError(() => err);
        }),
      );
  }

  find(userId: string): Observable<AppUser> {
    return this.http.get<AppUser>(`/users/${userId}`).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403)
          this.toast.error(this.translate.instant('auth.users.search.errorNotAdmin'));
        else this.toast.error(this.translate.instant('shared.errorMessages.unexpectedFetch'));
        return throwError(() => err);
      }),
    );
  }
}
