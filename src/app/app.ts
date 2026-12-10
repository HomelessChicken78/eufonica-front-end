import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './auth/auth';
import { Header } from './layout/header/header';
import { Player } from './playback/player/player';
import { NavDrawer } from './layout/nav-drawer/nav-drawer';
import { NavService } from './layout/nav-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Player, NavDrawer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('front-end');

  constructor(private auth: Auth, protected navService: NavService) {}

  async ngOnInit() {
    const isReturningFromCognito = new URLSearchParams(window.location.search).has('code');
    if (isReturningFromCognito) {
      await this.auth.login();
    } else {
      await this.auth.checkSession();
    }
  }
}
