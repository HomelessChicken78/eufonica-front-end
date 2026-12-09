import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpInterceptorFn } from './core/interceptors/api-base-url-interceptor';
import { accessTokenInterceptorFn } from './core/interceptors/api-access-token-header-interceptor';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideTranslateService } from '@ngx-translate/core';
import { provideNgxMatToast } from 'ngx-mat-toast';
import { httpErrorInterceptor } from './core/interceptors/http-error-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withInterceptors([accessTokenInterceptorFn, httpInterceptorFn, httpErrorInterceptor]),
    ),
    provideRouter(routes),
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: 'http://localhost:4200/i18n/',
        suffix: '.json',
      }),
      lang: 'en',
      fallbackLang: 'en',
    }),
    provideNgxMatToast({
      duration: 5000,
      position: { horizontal: 'end', vertical: 'top' },
    }),
  ],
};
