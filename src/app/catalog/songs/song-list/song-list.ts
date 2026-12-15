import { Component, computed } from '@angular/core';
import { SongCard } from '../song-card/song-card';
import { LikeService } from '../../../engagement/likes/like-service';
import { SongService } from '../song-service';
import { Auth } from '../../../auth/auth';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { NgxMatToastService } from 'ngx-mat-toast';
import {
  ConfirmActionModal,
  ConfirmActionData,
} from '../../../shared/components/confirm-delete-modal/confirm-action-modal';

@Component({
  selector: 'eufonica-song-list',
  imports: [SongCard],
  templateUrl: './song-list.html',
  styleUrl: './song-list.css',
})
export class SongList {
  constructor(
    private songService: SongService,
    public likeService: LikeService,
    private auth: Auth,
    private dialog: MatDialog,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  songs = computed(() => this.songService.songResults$()?.content ?? []);

  isOwner(artistOwnerId: string): boolean {
    return this.auth.affiliatedArtist()?.id === artistOwnerId;
  }

  onRemoveClick(event: { songId: string }): void {
    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.songs.delete.title'),
          message: this.translate.instant('catalog.songs.delete.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.songService.delete(event.songId).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.songs.delete.success'));
          this.songService.removeFromResults(event.songId);
        },
      });
    });
  }
}
