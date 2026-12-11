import { Component, input, output } from '@angular/core';
import { SongShort } from '../models/song-short';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { LikeService } from '../../likes/like-service';
import { Auth } from '../../../auth/auth';
import { PlayerService } from '../../../playback/player-service';
import { PlaySongButton } from '../play-song-button/play-song-button';

@Component({
  selector: 'eufonica-song-card',
  imports: [MatIcon, TranslatePipe, MatTooltip, PlaySongButton],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css',
})
export class SongCard {
  song = input.required<SongShort>();
  isLiked = input.required<boolean>();

  likeToggled = output<{ songId: string; delta: number }>();

  constructor(
    public likeService: LikeService,
    protected playerService: PlayerService,
    public auth: Auth,
  ) {}

  onLikeClick(): void {
    const songId = this.song().id;
    const delta = this.isLiked() ? -1 : +1;
    this.likeService.toggleSongLike(songId).subscribe({
      next: () => this.likeToggled.emit({ songId, delta }),
    });
  }
}
