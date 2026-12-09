import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './auth/auth';
import { Header } from './layout/header/header';
import { Player } from './playback/player/player';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Player],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('front-end');

  constructor(private auth: Auth) {}

  async ngOnInit() {
    const isReturningFromCognito = new URLSearchParams(window.location.search).has('code');
    if (isReturningFromCognito) {
      await this.auth.login();
    } else {
      await this.auth.checkSession();
    }
  }
}
