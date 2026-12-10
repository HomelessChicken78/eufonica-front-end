import { Component, signal } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButton, MatIconButton } from '@angular/material/button';
import { Auth } from '../../auth/auth';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { NavService } from '../nav-service';

@Component({
  selector: 'app-header',
  imports: [MatToolbarModule, MatButton, MatIcon, TranslatePipe, MatIconButton],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  isOnSignupPage = signal(false);

  constructor(
    public auth: Auth,
    protected navService: NavService,
    private router: Router,
  ) {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.isOnSignupPage.set(this.router.url === '/signup');
    });
  }

  login() {
    this.auth.login();
  }
}
