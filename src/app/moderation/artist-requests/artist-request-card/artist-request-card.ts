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
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'eufonica-artist-request-card',
  imports: [TranslatePipe, MatIcon, MatTooltip, MatProgressSpinner],
  templateUrl: './artist-request-card.html',
  styleUrl: './artist-request-card.css',
})
export class ArtistRequestCard {
  isAdmin = input(false);
  isOwner = input(false);
  artistRequest = input.required<ArtistRequestShort>();

  evaluated = output<{ requestId: string; status: RequestStatus; replacement?: ArtistRequestShort }>();

  private readonly artist = signal<Artist | null>(null);
  protected readonly artist$ = this.artist.asReadonly();

  private readonly user = signal<AppUser | null>(null);
  protected readonly user$ = this.user.asReadonly();

  private readonly isEvaluating = signal(false);
  protected readonly isEvaluating$ = this.isEvaluating.asReadonly();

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
    if (this.isEvaluating()) return;
    const requestId = this.artistRequest().id;

    this.isEvaluating.set(true);
    this.requestService.evaluate(requestId, true).subscribe({
      next: (result) => {
        if (result.convertedToExistingArtist) {
          this.handleConvertedToExistingArtist(requestId, result.createdRequest);
        } else {
          this.isEvaluating.set(false);
          this.evaluated.emit({ requestId, status: 'ACCEPTED' });
        }
      },
      error: () => this.isEvaluating.set(false),
    });
  }

  private handleConvertedToExistingArtist(originalRequestId: string, convertedRequest: ArtistRequest): void {
    const artistId = convertedRequest.requestedArtistId;
    if (!artistId) {
      this.isEvaluating.set(false);
      return;
    }

    this.artistService.getArtistById(artistId).subscribe({
      next: (existingArtist) => {
        this.isEvaluating.set(false);
        const dialogRef = this.dialog.open(ConvertToExistingRequestModal, {
          data: { artistName: existingArtist.name },
          disableClose: true,
        });

        dialogRef.afterClosed().subscribe((confirmed: boolean | undefined) => {
          if (confirmed === undefined) return;

          this.isEvaluating.set(true);
          this.requestService.evaluate(convertedRequest.id, confirmed).subscribe({
            next: () => {
              this.isEvaluating.set(false);
              const status: RequestStatus = confirmed ? 'ACCEPTED' : 'REJECTED';
              this.evaluated.emit({
                requestId: originalRequestId,
                status,
                replacement: {
                  id: convertedRequest.id,
                  status,
                  requestingUserId: convertedRequest.requestingUserId,
                  requestedName: convertedRequest.requestedName,
                  requestedArtistId: convertedRequest.requestedArtistId,
                },
              });
            },
            error: () => this.isEvaluating.set(false),
          });
        });
      },
      error: () => this.isEvaluating.set(false),
    });
  }

  onRejectClick(e: MouseEvent): void {
    e.stopPropagation();
    if (this.isEvaluating()) return;
    const requestId = this.artistRequest().id;

    this.isEvaluating.set(true);
    this.requestService.evaluate(requestId, false).subscribe({
      next: () => {
        this.isEvaluating.set(false);
        this.evaluated.emit({ requestId, status: 'REJECTED' });
      },
      error: () => this.isEvaluating.set(false),
    });
  }
}
