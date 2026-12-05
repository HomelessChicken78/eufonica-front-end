import { HttpParams } from '@angular/common/http';

export function toHttpParams<T extends object>(requestObject: T): HttpParams {
  let params = new HttpParams();
  (Object.keys(requestObject) as (keyof T)[]).forEach((key) => {
    const value = requestObject[key];
    if (value !== null && value !== undefined && value !== '') {
      params = params.set(String(key), String(value));
    }
  });
  return params;
}
