import { Component, input, output, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { PlaylistEntry } from '../models/playlist-entry';
import { MatTooltip } from '@angular/material/tooltip';
import { MatMiniFabButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { SongService } from '../../songs/song-service';
import { PlayerService } from '../../../playback/player-service';

@Component({
  selector: 'eufonica-playlist-entry-card',
  imports: [MatIcon, TranslatePipe, MatTooltip, MatMiniFabButton, MatProgressSpinner],
  templateUrl: './playlist-entry-card.html',
  styleUrl: './playlist-entry-card.css',
})
export class PlaylistEntryCard {
  entry = input.required<PlaylistEntry>();
  isOwner = input(false);

  removeClicked = output<string>();

  protected readonly isLoadingSong = signal(false);

  constructor(
    private songService: SongService,
    protected playerService: PlayerService,
  ) {}

  onPlayClick(): void {
    const songId = this.entry().songId;
    if (!songId || this.isLoadingSong()) return;

    this.isLoadingSong.set(true);
    this.songService.findSong(songId).subscribe({
      next: (song) => {
        this.isLoadingSong.set(false);
        this.playerService.playOrStop(this.songService.toShort(song), this.entry().id);
      },
      error: () => this.isLoadingSong.set(false),
    });
  }

  onRemoveClick(): void {
    this.removeClicked.emit(this.entry().id);
  }
}
