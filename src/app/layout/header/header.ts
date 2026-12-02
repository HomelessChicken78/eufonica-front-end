import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-header',
  imports: [MatToolbarModule, MatButton],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  constructor(private auth: Auth) {}

  login() {
    this.auth.login();
  }
}
