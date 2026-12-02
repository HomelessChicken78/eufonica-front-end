import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpInterceptorFn } from './core/interceptors/api-base-url-interceptor';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { accessTokenInterceptorFn } from './core/interceptors/api-access-token-header-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([accessTokenInterceptorFn, httpInterceptorFn])),
    provideRouter(routes),
    provideOAuthClient(),
  ],
};
