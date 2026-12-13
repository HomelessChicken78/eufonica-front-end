import { Component, effect, input, output, signal } from '@angular/core';
import { ArtistRequestShort } from '../models/artist-request-short';
import { ArtistService } from '../../../catalog/artists/artist-service';
import { Artist } from '../../../catalog/artists/models/artist';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { AppUserService } from '../../../auth/app-users/app-user-service';
import { AppUser } from '../../../auth/models/app-user';
import { RequestStatus } from '../models/request-status';
import { ArtistRequestsService } from '../artist-requests-service';
import { MatDialog } from '@angular/material/dialog';
import { ConvertToExistingRequestModal } from '../convert-to-existing-request-modal/convert-to-existing-request-modal';
import { ArtistRequest } from '../models/artist-request';

@Component({
  selector: 'eufonica-artist-request-card',
  imports: [TranslatePipe, MatIcon, MatTooltip],
  templateUrl: './artist-request-card.html',
  styleUrl: './artist-request-card.css',
})
export class ArtistRequestCard {
  isAdmin = input(false);
  isOwner = input(false);
  artistRequest = input.required<ArtistRequestShort>();

  evaluated = output<{ requestId: string; status: RequestStatus }>();

  private readonly artist = signal<Artist | null>(null);
  protected readonly artist$ = this.artist.asReadonly();

  private readonly user = signal<AppUser | null>(null);
  protected readonly user$ = this.user.asReadonly();

  constructor(
    private artistService: ArtistService,
    private userService: AppUserService,
    private requestService: ArtistRequestsService,
    private dialog: MatDialog,
  ) {
    effect(() => {
      const artistId = this.artistRequest().requestedArtistId;

      if (artistId) {
        this.artistService.getArtistById(artistId).subscribe({
          next: (result) => this.artist.set(result),
        });
      }
    });

    effect(() => {
      const userId = this.artistRequest().requestingUserId;

      if (this.isAdmin()) {
        this.userService.find(userId).subscribe({
          next: (result) => {
            this.user.set(result);
          },
        });
      }
    });
  }

  onAcceptClick(e: MouseEvent): void {
    e.stopPropagation();
    const requestId = this.artistRequest().id;

    this.requestService.evaluate(requestId, true).subscribe({
      next: (result) => {
        if (result.convertedToExistingArtist) {
          this.handleConvertedToExistingArtist(result.createdRequest);
        } else {
          this.evaluated.emit({ requestId, status: 'ACCEPTED' });
        }
      },
    });
  }

  private handleConvertedToExistingArtist(convertedRequest: ArtistRequest): void {
    const artistId = convertedRequest.requestedArtistId;
    if (!artistId) return;

    this.artistService.getArtistById(artistId).subscribe({
      next: (existingArtist) => {
        const dialogRef = this.dialog.open(ConvertToExistingRequestModal, {
          data: { artistName: existingArtist.name },
          disableClose: true,
        });

        dialogRef.afterClosed().subscribe((confirmed: boolean | undefined) => {
          if (confirmed === undefined) return;

          this.requestService.evaluate(convertedRequest.id, confirmed).subscribe({
            next: () =>
              this.evaluated.emit({
                requestId: convertedRequest.id,
                status: confirmed ? 'ACCEPTED' : 'REJECTED',
              }),
          });
        });
      },
    });
  }

  onRejectClick(e: MouseEvent): void {
    e.stopPropagation();
    const requestId = this.artistRequest().id;

    this.requestService.evaluate(requestId, false).subscribe({
      next: () => this.evaluated.emit({ requestId, status: 'REJECTED' }),
    });
  }
}
