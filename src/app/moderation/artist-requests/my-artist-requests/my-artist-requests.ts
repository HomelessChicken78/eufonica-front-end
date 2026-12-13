import { Component, computed, signal } from '@angular/core';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { ArtistRequestShort } from '../models/artist-request-short';
import { TranslatePipe } from '@ngx-translate/core';
import { AddCard } from '../../../shared/components/add-card/add-card';
import { PlaylistCard } from '../../../catalog/playlists/playlist-card/playlist-card';
import { ArtistRequestCard } from '../artist-request-card/artist-request-card';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'eufonica-my-artist-requests',
  imports: [
    BackButton,
    TranslatePipe,
    AddCard,
    PlaylistCard,
    ArtistRequestCard,
    MatButton,
    MatIcon,
    MatProgressSpinner,
  ],
  templateUrl: './my-artist-requests.html',
  styleUrl: './my-artist-requests.css',
})
export class MyArtistRequests {
  private readonly ownedRequests = signal<ArtistRequestShort[]>([]);
  protected readonly ownedRequests$ = this.ownedRequests.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage < this.totalPages());

  currentPage = 1;
}
