import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NavService {
  private readonly isMenuOpen = signal(false);
  readonly isMenuOpen$ = this.isMenuOpen.asReadonly();

  open() {
    this.isMenuOpen.set(true);
  }

  close() {
    this.isMenuOpen.set(false);
  }

  toggle() {
    if (this.isMenuOpen()) this.close();
    else this.open();
  }
}
