import { Component, input } from '@angular/core';
import { SongShort } from '../models/song-short';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { LikeService } from '../../likes/like-service';
import { Auth } from '../../../auth/auth';

@Component({
  selector: 'eufonica-song-card',
  imports: [MatIcon, TranslatePipe, MatTooltip],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css',
})
export class SongCard {
  song = input.required<SongShort>();
  isLiked = input.required<boolean>();

  constructor(
    public likeService: LikeService,
    public auth: Auth,
  ) {}

  onLikeClick(): void {
    this.likeService.toggleSongLike(this.song().id).subscribe();
  }
}
