import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OAuthService } from 'angular-oauth2-oidc';
import { inject } from '@angular/core';

export const accessTokenInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const oAuthService = inject(OAuthService);
  const isRelativeUrl = !req.url.startsWith('https://') && !req.url.startsWith('http://');

  let updatedReq = req;
  if (isRelativeUrl) {
    const token = oAuthService.getAccessToken();

    updatedReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`),
    });
  }
  return next(updatedReq);
};
