import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { NavService } from '../nav-service';
import { Auth } from '../../auth/auth';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { BecomeArtistModal } from '../../moderation/artist-requests/become-artist-modal/become-artist-modal';

@Component({
  selector: 'eufonica-nav-drawer',
  imports: [MatIcon, RouterLink, TranslatePipe],
  templateUrl: './nav-drawer.html',
  styleUrl: './nav-drawer.css',
})
export class NavDrawer {
  constructor(
    protected navService: NavService,
    protected auth: Auth,
    private dialog: MatDialog,
  ) {}

  onLinkClick(): void {
    this.navService.close();
  }

  onBecomeArtistClick(): void {
    this.navService.close();
    this.dialog.open(BecomeArtistModal, {
      width: '800px',
      maxWidth: '90vw',
      autoFocus: false,
    });
  }
}
