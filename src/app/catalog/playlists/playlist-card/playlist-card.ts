import { Component, input, output } from '@angular/core';
import { PlaylistShort } from '../models/playlist-short';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { MatTooltip } from '@angular/material/tooltip';
import { LikeService } from '../../../engagement/likes/like-service';
import { Auth } from '../../../auth/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'eufonica-playlist-card',
  imports: [MatIcon, TranslatePipe, MatTooltip],
  templateUrl: './playlist-card.html',
  styleUrl: './playlist-card.css',
})
export class PlaylistCard {
  playlist = input.required<PlaylistShort>();
  isLiked = input.required<boolean>();
  isOwner = input(false);

  editClicked = output<string>();
  removeClicked = output<string>();
  likeToggled = output<{ playlistId: string; delta: number }>();

  constructor(
    public likeService: LikeService,
    private router: Router,
    public auth: Auth,
  ) {}

  onLikeClick(e: MouseEvent): void {
    e.stopPropagation();
    const playlistId = this.playlist().id;
    const delta = this.isLiked() ? -1 : +1;
    this.likeService.togglePlaylistLike(playlistId).subscribe({
      next: () => this.likeToggled.emit({ playlistId, delta }),
    });
  }

  onCardClick(): void {
    this.router.navigate(['/playlists', this.playlist().id]);
  }

  onEditClick(e: MouseEvent): void {
    e.stopPropagation();
    this.editClicked.emit(this.playlist().id);
  }

  onRemoveClick(e: MouseEvent): void {
    e.stopPropagation();
    this.removeClicked.emit(this.playlist().id);
  }
}
