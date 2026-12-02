import { Injectable, signal } from '@angular/core';
import { AuthConfig, OAuthService } from 'angular-oauth2-oidc';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { GeneralErrorResponse } from '../core/models/general-error-response';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private authConfig: AuthConfig = {
    issuer: environment.cognito.issuer,
    clientId: environment.cognito.clientId,
    redirectUri: environment.cognito.redirectUri,
    responseType: 'code',
    scope: 'openid email',
    strictDiscoveryDocumentValidation: false,
  };

  private _isLoggedIn = signal(false);
  public readonly isLoggedIn = this._isLoggedIn.asReadonly();

  constructor(
    private oAuthService: OAuthService,
    private http: HttpClient,
    private router: Router,
  ) {
    this.oAuthService.configure(this.authConfig);
  }

  async initLogin() {
    return await this.oAuthService.loadDiscoveryDocumentAndTryLogin();
  }

  login() {
    if (this.oAuthService.hasValidAccessToken()) {
      this.http.get('/users/me').subscribe({
        next: () => {this._isLoggedIn.set(true)},
        error: (err: HttpErrorResponse) => {
          const body = err.error as GeneralErrorResponse | null;
          if (body?.reason === 'IDENTITY_NOT_RECOGNIZED') {
            this.router.navigate(['/signup']);
          }
        },
      });
    } else {
      this.oAuthService.initCodeFlow();
    }
  }
}
