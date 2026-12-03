import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { from, Observable, switchMap } from 'rxjs';
import { fetchAuthSession } from 'aws-amplify/auth';

export const accessTokenInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const isRelativeUrl = !req.url.startsWith('https://') && !req.url.startsWith('http://');

  let updatedReq = req;
  if (isRelativeUrl) {
    return from(fetchAuthSession()).pipe(
      switchMap((session) => {
        updatedReq = req.clone({
          headers: req.headers.set('Authorization', `Bearer ${session.tokens?.accessToken}`),
        });
        return next(updatedReq);
      })
    )
  }
  return next(updatedReq);
};
