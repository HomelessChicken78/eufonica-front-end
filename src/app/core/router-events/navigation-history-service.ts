import { Injectable, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NavigationHistoryService {
  private readonly previousUrl = signal<string | null>(null);
  readonly previousUrl$ = this.previousUrl.asReadonly();

  private currentUrl: string | null = null;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.previousUrl.set(this.currentUrl);
        this.currentUrl = event.urlAfterRedirects;
      });
  }
}
