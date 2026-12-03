import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Auth } from './auth/auth';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('front-end');

  constructor(private auth: Auth) {}

  async ngOnInit() {
    const hasAuthCode = new URLSearchParams(window.location.search).has('code');
    await this.auth.initLogin();
    if (hasAuthCode) {
      this.auth.login();
    }
  }
}
