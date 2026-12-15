import { Component, computed, signal } from '@angular/core';
import { PlaylistService } from '../playlist-service';
import { PlaylistShort } from '../models/playlist-short';
import { PlaylistCard } from '../playlist-card/playlist-card';
import { LikeService } from '../../../engagement/likes/like-service';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import { forkJoin, Observable } from 'rxjs';
import {
  ConfirmActionModal,
  ConfirmActionData,
} from '../../../shared/components/confirm-delete-modal/confirm-action-modal';
import {
  EditPlaylistModal,
  EditPlaylistData,
  EditPlaylistResult,
} from '../edit-playlist-modal/edit-playlist-modal';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { AddCard } from '../../../shared/components/add-card/add-card';

@Component({
  selector: 'eufonica-my-playlists',
  imports: [
    PlaylistCard,
    MatProgressSpinner,
    MatButton,
    MatIcon,
    TranslatePipe,
    BackButton,
    AddCard,
  ],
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
    () => this.currentPage() < this.totalPages(),
  );

  private readonly currentPage = signal<number>(1);

  constructor(
    private playlistService: PlaylistService,
    public likeService: LikeService,
    private dialog: MatDialog,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.playlistService.search({ creator: 'me' }, undefined, undefined, pageNumber).subscribe({
      next: (result) => {
        this.currentPage.set(result.currentPage);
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
    this.fetchPage(this.currentPage() + 1, true);
  }

  onLikeToggled(event: { playlistId: string; delta: number }): void {
    this.ownedPlaylists.update((current) =>
      current.map((p) =>
        p.id === event.playlistId ? { ...p, amountLikes: p.amountLikes + event.delta } : p,
      ),
    );
  }

  onRemoveClick(playlistId: string): void {
    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.playlists.delete.title'),
          message: this.translate.instant('catalog.playlists.delete.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.playlistService.delete(playlistId).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.playlists.delete.success'));
          this.ownedPlaylists.update((current) =>
            current.filter((playlist) => playlist.id !== playlistId),
          );
        },
      });
    });
  }

  onCreateClick(): void {
    const dialogRef = this.dialog.open<EditPlaylistModal, EditPlaylistData, EditPlaylistResult>(
      EditPlaylistModal,
      {
        data: {
          currentName: '',
          currentVisibility: 'PUBLIC',
          mode: 'create',
        },
      },
    );

    dialogRef.afterClosed().subscribe((result) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!result) return;

      this.playlistService
        .create({ name: result.name, visibility: result.visibility })
        .subscribe({
          next: () => {
            this.toast.success(this.translate.instant('catalog.playlists.create.success'));
            this.fetchPage(1, false);
          },
        });
    });
  }

  onEditClick(playlistId: string): void {
    const playlist = this.ownedPlaylists().find((p) => p.id === playlistId);
    if (!playlist) return;

    const dialogRef = this.dialog.open<EditPlaylistModal, EditPlaylistData, EditPlaylistResult>(
      EditPlaylistModal,
      {
        data: {
          currentName: playlist.name,
          currentVisibility: playlist.visibility,
        },
      },
    );

    dialogRef.afterClosed().subscribe((result) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!result) return;

      const nameChanged = result.name !== playlist.name;
      const visibilityChanged = result.visibility !== playlist.visibility;
      if (!nameChanged && !visibilityChanged) return;

      const requests: Observable<void>[] = [];
      if (nameChanged) requests.push(this.playlistService.rename(playlistId, result.name));
      if (visibilityChanged)
        requests.push(this.playlistService.setVisibility(playlistId, result.visibility));

      forkJoin(requests).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.playlists.edit.success'));
          this.ownedPlaylists.update((current) =>
            current.map((p) =>
              p.id === playlistId
                ? { ...p, name: result.name, visibility: result.visibility }
                : p,
            ),
          );
        },
      });
    });
  }
}
