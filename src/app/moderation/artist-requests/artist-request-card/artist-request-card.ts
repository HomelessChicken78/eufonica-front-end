import { Component, effect, input, signal } from '@angular/core';
import { ArtistRequestShort } from '../models/artist-request-short';
import { ArtistService } from '../../../catalog/artists/artist-service';
import { Artist } from '../../../catalog/artists/models/artist';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'eufonica-artist-request-card',
  imports: [TranslatePipe, MatIcon, MatTooltip],
  templateUrl: './artist-request-card.html',
  styleUrl: './artist-request-card.css',
})
export class ArtistRequestCard {
  artistRequest = input.required<ArtistRequestShort>();

  private readonly artist = signal<Artist | null>(null);
  protected readonly artist$ = this.artist.asReadonly();

  constructor(private artistService: ArtistService) {
    effect(() => {
      const artistId = this.artistRequest().requestedArtistId;

      if (artistId) {
        this.artistService.getArtistById(artistId).subscribe({
          next: (result) => this.artist.set(result),
        });
      }
    });
  }
}
