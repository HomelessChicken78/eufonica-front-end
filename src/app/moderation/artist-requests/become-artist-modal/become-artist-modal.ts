import { Component, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton, MatIconButton } from '@angular/material/button';
import { Router } from '@angular/router';

@Component({
  selector: 'eufonica-become-artist-modal',
  imports: [MatIcon, TranslatePipe, MatTooltip, MatButton, MatIconButton],
  templateUrl: './become-artist-modal.html',
  styleUrl: './become-artist-modal.css',
})
export class BecomeArtistModal {
  private readonly dialogRef = inject(MatDialogRef<BecomeArtistModal>);

  constructor(private router: Router) {}

  onCloseClick(): void {
    this.dialogRef.close();
  }

  onNewClick() {
    this.router.navigate(['artists/requests/send/new']);
    this.dialogRef.close();
  }

  onExistingClick() {
    this.router.navigate(['artists/requests/send/existing']);
    this.dialogRef.close();
  }
}
