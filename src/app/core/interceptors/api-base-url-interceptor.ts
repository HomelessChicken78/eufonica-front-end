import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

const apiUrl = environment.apiUrl;

export const HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const updatedUrl =
    req.url.startsWith('https://') || req.url.startsWith('http://')
      ? req.url
      : `${apiUrl}${req.url}`;
  const updatedReq = req.clone({ url: updatedUrl });
  return next(updatedReq);
};
