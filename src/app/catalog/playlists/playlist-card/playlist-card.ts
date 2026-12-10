import { Component, input } from '@angular/core';
import { PlaylistShort } from '../models/playlist-short';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { MatTooltip } from '@angular/material/tooltip';
import { LikeService } from '../../likes/like-service';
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

  constructor(
    public likeService: LikeService,
    private router: Router,
    public auth: Auth,
  ) {}

  onLikeClick(e: MouseEvent): void {
    e.stopPropagation();
    this.likeService.togglePlaylistLike(this.playlist().id).subscribe();
  }

  onCardClick(): void {
    this.router.navigate(['/playlists', this.playlist().id]);
  }
}
