import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { NavService } from '../nav-service';
import { Auth } from '../../auth/auth';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'eufonica-nav-drawer',
  imports: [MatIcon, RouterLink],
  templateUrl: './nav-drawer.html',
  styleUrl: './nav-drawer.css',
})
export class NavDrawer {
  constructor(
    protected navService: NavService,
    protected auth: Auth,
  ) {}

  onLinkClick(): void {
    this.navService.close();
  }
}
