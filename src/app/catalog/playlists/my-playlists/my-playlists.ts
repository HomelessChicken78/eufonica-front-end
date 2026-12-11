import { Component, signal } from '@angular/core';
import { PlaylistService } from '../playlist-service';
import { PlaylistShort } from '../models/playlist-short';

@Component({
  selector: 'eufonica-my-playlists',
  imports: [],
  templateUrl: './my-playlists.html',
  styleUrl: './my-playlists.css',
})
export class MyPlaylists {
  private readonly ownedPlaylists = signal<PlaylistShort[]>([]);
  protected readonly ownedPlaylists$ = this.ownedPlaylists.asReadonly();

  private readonly isLoading = signal<boolean>(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  currentPage = 1;

  constructor(private playlistService: PlaylistService) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.playlistService.search({ creator: 'me' }).subscribe({
      next: (result) => {
        this.currentPage = pageNumber;
        this.ownedPlaylists.update((prev) =>
          append ? [...prev, ...result.content] : result.content,
        );
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  ngOnInit() {
    this.fetchPage(1, false);
  }

  loadMore(): void {
    this.fetchPage(this.currentPage + 1, true);
  }
}
