import { Injectable, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavigationHistoryService {
  private readonly history = signal<string[]>([]);

  private readonly previousUrl = signal<string | null>(null);
  readonly previousUrl$ = this.previousUrl.asReadonly();

  private skipNextPush = false;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (this.skipNextPush) {
          this.skipNextPush = false;
        } else {
          this.history.update((stack) => [...stack, event.urlAfterRedirects]);
        }

        const stack = this.history();
        this.previousUrl.set(stack.length >= 2 ? stack[stack.length - 2] : null);
      });
  }

  goBack(): void {
    const stack = this.history();
    if (stack.length < 2) {
      this.router.navigateByUrl('/');
      return;
    }

    const target = stack[stack.length - 2];

    this.history.set(stack.slice(0, -1));
    this.skipNextPush = true;

    this.router.navigateByUrl(target);
  }
}
