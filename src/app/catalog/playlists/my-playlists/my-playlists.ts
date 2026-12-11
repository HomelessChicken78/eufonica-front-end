import { Component, computed, signal } from '@angular/core';
import { PlaylistService } from '../playlist-service';
import { PlaylistShort } from '../models/playlist-short';
import { PlaylistCard } from '../playlist-card/playlist-card';
import { LikeService } from '../../likes/like-service';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-my-playlists',
  imports: [PlaylistCard, MatProgressSpinner, MatButton, MatIcon, TranslatePipe],
  templateUrl: './my-playlists.html',
  styleUrl: './my-playlists.css',
})
export class MyPlaylists {
  private readonly ownedPlaylists = signal<PlaylistShort[]>([]);
  protected readonly ownedPlaylists$ = this.ownedPlaylists.asReadonly();

  private readonly isLoading = signal<boolean>(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(
    () => this.currentPage < this.totalPages(),
  );

  currentPage = 1;

  constructor(
    private playlistService: PlaylistService,
    public likeService: LikeService,
  ) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.playlistService.search({ creator: 'me' }, undefined, undefined, pageNumber).subscribe({
      next: (result) => {
        this.currentPage = result.currentPage;
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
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
    if (!this.hasMorePages()) return;
    this.fetchPage(this.currentPage + 1, true);
  }

  onLikeToggled(event: { playlistId: string; delta: number }): void {
    this.ownedPlaylists.update((current) =>
      current.map((p) =>
        p.id === event.playlistId ? { ...p, amountLikes: p.amountLikes + event.delta } : p,
      ),
    );
  }
}
