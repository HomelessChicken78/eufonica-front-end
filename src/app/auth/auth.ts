import { Injectable, signal } from '@angular/core';
import { signInWithRedirect, signOut, fetchAuthSession } from 'aws-amplify/auth';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { GeneralErrorResponse } from '../core/models/general-error-response';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private _isLoggedIn = signal(false);
  public readonly isLoggedIn = this._isLoggedIn.asReadonly();

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  markAsLoggedIn() {
    this._isLoggedIn.set(true);
  }

  async checkSession(): Promise<void> {
    const session = await fetchAuthSession();
    if (session.tokens !== undefined) {
      this.http.get('/users/me').subscribe({
        next: () => {
          this.markAsLoggedIn();
        },
        error: (err: HttpErrorResponse) => {
          const body = err.error as GeneralErrorResponse | null;
          if (body?.reason === 'IDENTITY_NOT_RECOGNIZED') {
            this.router.navigate(['/signup']);
          }
        },
      });
    }
  }

  async login() {
    const session = await fetchAuthSession();
    if (session.tokens !== undefined) {
      await this.checkSession();
    } else {
      signInWithRedirect();
    }
  }

  async logout() {
    await signOut();
    this._isLoggedIn.set(false);
  }
}
