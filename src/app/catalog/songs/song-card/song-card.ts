import { Component, computed, input, output } from '@angular/core';
import { SongShort } from '../models/song-short';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { LikeService } from '../../../engagement/likes/like-service';
import { Auth } from '../../../auth/auth';
import { PlayerService } from '../../../playback/player-service';
import { PlaySongButton } from '../play-song-button/play-song-button';
import { Router } from '@angular/router';
import { Album } from '../../albums/models/album';

@Component({
  selector: 'eufonica-song-card',
  imports: [MatIcon, TranslatePipe, MatTooltip, PlaySongButton],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css',
})
export class SongCard {
  song = input.required<SongShort>();
  isLiked = input.required<boolean>();
  isOwner = input(false);
  album = input<Album | null>(null);

  likeToggled = output<{ songId: string; delta: number }>();
  removeClicked = output<{ songId: string; albumId?: string }>();

  protected readonly showDeleteButton = computed(
    () => this.auth.isAdmin() || this.isOwner() || this.album() !== null,
  );

  protected readonly isLastSongInAlbum = computed(() => {
    const album = this.album();
    return album !== null && album.songIds.length <= 1;
  });

  protected readonly artistNames = computed(() =>
    this.song().creditedArtists.map((a) => a.name).join(', '),
  );

  constructor(
    public likeService: LikeService,
    protected playerService: PlayerService,
    public auth: Auth,
    private router: Router
  ) {}

  onLikeClick(e: Event): void {
    e.stopPropagation()
    const songId = this.song().id;
    const delta = this.isLiked() ? -1 : +1;
    this.likeService.toggleSongLike(songId).subscribe({
      next: () => this.likeToggled.emit({ songId, delta }),
    });
  }

  onCardClick(): void {
    this.router.navigate(['/songs', this.song().id]);
  }

  onRemoveClick(e: MouseEvent): void {
    e.stopPropagation();

    if (this.isLastSongInAlbum()) return;

    const album = this.album();
    this.removeClicked.emit({ songId: this.song().id, albumId: album?.id });
  }
}
