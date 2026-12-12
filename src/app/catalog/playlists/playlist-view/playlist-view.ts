import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Playlist } from '../models/playlist';
import { PlaylistEntry } from '../models/playlist-entry';
import { PlaylistService } from '../playlist-service';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { forkJoin, Observable } from 'rxjs';
import { UuidService } from '../../../shared/utils/uuid-service';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatIcon } from '@angular/material/icon';
import { translate, TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PlaylistEntryCard } from '../playlist-entry-card/playlist-entry-card';
import { MatButton } from '@angular/material/button';
import { Auth } from '../../../auth/auth';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmActionModal } from '../../../shared/components/confirm-delete-modal/confirm-action-modal';
import { NgxMatToastService } from 'ngx-mat-toast';
import { HttpErrorResponse } from '@angular/common/http';
import { NavigationHistoryService } from '../../../core/router-events/navigation-history-service';
import { AddSongsModal } from '../add-songs-modal/add-songs-modal';
import { EditPlaylistModal, EditPlaylistResult } from '../edit-playlist-modal/edit-playlist-modal';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { AddCard } from '../../../shared/components/add-card/add-card';
import { PlayerService } from '../../../playback/player-service';
import { QueueItem } from '../../../playback/models/queue-item';
import { SongService } from '../../songs/song-service';

@Component({
  selector: 'eufonica-playlist-view',
  imports: [
    MatProgressSpinner,
    MatIcon,
    TranslatePipe,
    PlaylistEntryCard,
    MatButton,
    DragDropModule,
    BackButton,
    AddCard,
  ],
  templateUrl: './playlist-view.html',
  styleUrl: './playlist-view.css',
})
export class PlaylistView {
  private readonly playlistId = signal<string | null>(null);
  protected readonly playlistId$ = this.playlistId.asReadonly();

  private readonly playlist = signal<Playlist | null>(null);
  protected readonly playlist$ = this.playlist.asReadonly();
  private readonly entries = signal<PlaylistEntry[]>([]);
  protected readonly entries$ = this.entries.asReadonly();
  private readonly isLoadingMore = signal(false);
  protected readonly isLoadingMore$ = this.isLoadingMore.asReadonly();

  protected readonly isOwner = computed(() => {
    const user = this.auth.currentUser$();
    const p = this.playlist();
    return user !== null && p !== null && user.id === p.creatorId;
  });

  private currentPage = 1;

  protected readonly hasMorePages = computed(() => {
    const p = this.playlist();
    return p !== null && p.playlistEntries.currentPage < p.playlistEntries.totalPages;
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private navigationHistory: NavigationHistoryService,
    private translate: TranslateService,
    private auth: Auth,
    private playlistService: PlaylistService,
    private dialog: MatDialog,
    private uuidService: UuidService,
    private toast: NgxMatToastService,
    private playerService: PlayerService,
    private songService: SongService,
  ) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    const id = this.playlistId();
    if (!id) return;

    if (!this.uuidService.isValid(id)) {
      this.router.navigate(['/not-found']);
      return;
    }

    this.isLoadingMore.set(true);
    this.playlistService.find(id, 'POSITION', 50, pageNumber).subscribe({
      next: (result) => {
        this.currentPage = pageNumber;
        this.playlist.set(result);
        this.entries.update((prev) =>
          append ? [...prev, ...result.playlistEntries.content] : result.playlistEntries.content,
        );
        this.isLoadingMore.set(false);
      },
      error: () => {
        this.isLoadingMore.set(false);
      },
    });
  }

  ngOnInit() {
    this.playlistId.set(this.route.snapshot.paramMap.get('id'));
    this.fetchPage(1, false);
  }

  loadMore(): void {
    this.fetchPage(this.currentPage + 1, true);
  }

  onDeleteClick() {
    const dialogRef = this.dialog.open(ConfirmActionModal, {
      data: {
        title: this.translate.instant('catalog.playlists.delete.title'),
        message: this.translate.instant('catalog.playlists.delete.message'),
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      // Material returns focus to the button that opened the dialog, which
      // leaves its focus-state-layer visibly "stuck on" (more noticeable now
      // that it's colored red via .btn-danger). Blur it once the dialog is
      // gone so it doesn't look like a lingering hover/active state.
      (document.activeElement as HTMLElement | null)?.blur();

      if (confirmed) {
        this.deletePlaylist();
      }
    });
  }

  private deletePlaylist(): void {
    const id = this.playlistId();
    if (!id) return;

    this.playlistService.delete(id).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('catalog.playlists.delete.success'));
        this.navigationHistory.goBack();
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 403) {
          this.toast.error(this.translate.instant('catalog.playlists.delete.errorNotOwner'));
        } else if (err.status === 404) {
          this.toast.error(this.translate.instant('catalog.playlists.delete.errorNotFound'));
        }
      },
    });
  }

  onAddSongsClick(): void {
    const dialogRef = this.dialog.open(AddSongsModal);

    dialogRef.afterClosed().subscribe((songIds: string[] | undefined) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (songIds && songIds.length > 0) {
        this.addSongs(songIds);
      }
    });
  }

  private addSongs(songIds: string[]): void {
    const id = this.playlistId();
    if (!id) return;

    this.playlistService.addSongs(id, songIds).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('catalog.playlists.addSongs.success'));
        this.fetchPage(1, false);
      },
    });
  }

  onEntryDrop(event: CdkDragDrop<PlaylistEntry[]>): void {
    if (!this.playlistId() || event.previousIndex === event.currentIndex) return;

    const originalEntries = [...this.entries()];
    const draggedEntry = originalEntries[event.previousIndex];
    const reordered = [...originalEntries];

    moveItemInArray(reordered, event.previousIndex, event.currentIndex);

    this.entries.set(reordered);

    const newRankOrder = event.currentIndex + 1;

    this.playlistService
      .repositionEntry(this.playlistId()!, draggedEntry.id, newRankOrder)
      .subscribe({
        next: () => {
          this.fetchPage(1, false);
        },
        error: () => {
          this.entries.set(originalEntries);
        },
      });
  }

  onRemoveEntryClick(entryId: string): void {
    const id = this.playlistId();
    if (!id) return;

    this.playlistService.removeEntry(id, entryId).subscribe({
      next: () => {
        this.entries
          .update(
            (current) => current.filter((entry) => entry.id !== entryId)
          );
      },
    });
  }

  onPlayAllClick(): void {
    const playableEntries = this.entries().filter((entry) => entry.title !== null);
    if (playableEntries.length === 0) return;

    forkJoin(playableEntries.map((entry) => this.songService.findSong(entry.songId))).subscribe({
      next: (songs) => {
        const items: QueueItem[] = songs.map((song, i) => ({
          song: this.songService.toShort(song),
          entry: playableEntries[i],
        }));
        this.playerService.playAll(items);
      },
    });
  }

  onEditClick(): void {
    const playlist = this.playlist();
    if (!playlist) return;

    const dialogRef = this.dialog.open(EditPlaylistModal, {
      data: {
        currentName: playlist.name,
        currentVisibility: playlist.visibility,
      },
    });

    dialogRef.afterClosed().subscribe((result: EditPlaylistResult | undefined) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!result) return;

      const nameChanged = result.name !== playlist.name;
      const visibilityChanged = result.visibility !== playlist.visibility;

      if (!nameChanged && !visibilityChanged) return;

      this.applyPlaylistEdit(result, nameChanged, visibilityChanged);
    });
  }

  private applyPlaylistEdit(
    result: EditPlaylistResult,
    nameChanged: boolean,
    visibilityChanged: boolean,
  ): void {
    const id = this.playlistId();
    if (!id) return;

    const requests: Observable<void>[] = [];
    if (nameChanged) requests.push(this.playlistService.rename(id, result.name));
    if (visibilityChanged)
      requests.push(this.playlistService.setVisibility(id, result.visibility));

    forkJoin(requests).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('catalog.playlists.edit.success'));
        this.fetchPage(1, false);
      },
    });
  }
}
