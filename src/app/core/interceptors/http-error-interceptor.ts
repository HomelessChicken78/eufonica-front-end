import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import { TranslateService } from '@ngx-translate/core';
import { catchError, throwError } from 'rxjs';
import { SKIP_ERROR_INTERCEPTOR } from '../../shared/http/http-context-tokens';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.includes('/i18n/'))
    return next(req);

  const toast = inject(NgxMatToastService);
  const translate = inject(TranslateService);

  return next(req)
    .pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status >= 500 && !req.context.get(SKIP_ERROR_INTERCEPTOR)) {
        toast.error(translate.instant('shared.errorMessages.unexpected'));
      }
      return throwError(() => err);
    }),
  );
};
