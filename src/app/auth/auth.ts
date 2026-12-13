import { computed, Injectable, signal } from '@angular/core';
import { signInWithRedirect, signOut, fetchAuthSession } from 'aws-amplify/auth';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { GeneralErrorResponse } from '../core/models/general-error-response';
import { AppUser } from './models/app-user';
import { ArtistShort } from '../catalog/artists/models/artist-short';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private _isLoggedIn = signal(false);
  readonly isLoggedIn = this._isLoggedIn.asReadonly();

  private readonly currentUser = signal<AppUser | null>(null);
  readonly currentUser$ = this.currentUser.asReadonly();

  private readonly groups = signal<string[] | null>(null);
  readonly groups$ = this.groups.asReadonly();

  readonly isArtist = computed(() => this.currentUser()?.affiliatedArtist != null);
  readonly affiliatedArtist = computed<ArtistShort | null>(
    () => this.currentUser()?.affiliatedArtist ?? null,
  );
  readonly isAdmin = computed(() => this.groups()?.includes('admin') ?? false);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  private async loadGroups() {
    const session = await fetchAuthSession();
    const groups =
      (session.tokens?.accessToken.payload['cognito:groups'] as string[] | undefined) ?? null;
    this.groups.set(groups);

    return session;
  }

  markAsLoggedIn() {
    this._isLoggedIn.set(true);
  }

  refreshCurrentUser(): void {
    this.http.get<AppUser>('/users/me').subscribe({
      next: (result) => {
        this.currentUser.set(result);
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

  async checkSession(): Promise<void> {
    const session = await this.loadGroups();
    if (session.tokens !== undefined) {
      this.refreshCurrentUser();
    }
  }

  async refreshSession(): Promise<void> {
    await fetchAuthSession({ forceRefresh: true });
    await this.checkSession();
  }

  async login() {
    const session = await fetchAuthSession({ forceRefresh: true });
    if (session.tokens !== undefined) {
      await this.checkSession();
    } else {
      signInWithRedirect();
    }
  }

  async logout() {
    await signOut();
    this.groups.set(null);
    this.currentUser.set(null);
    this._isLoggedIn.set(false);
  }
}
