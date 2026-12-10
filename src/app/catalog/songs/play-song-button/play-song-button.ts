import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMiniFabButton } from '@angular/material/button';
import { SongShort } from '../models/song-short';
import { PlayerService } from '../../../playback/player-service';

@Component({
  selector: 'eufonica-play-song-button',
  imports: [MatIcon, MatMiniFabButton],
  templateUrl: './play-song-button.html',
  styleUrl: './play-song-button.css',
})
export class PlaySongButton {
  song = input.required<SongShort>();

  constructor(protected playerService: PlayerService) {}
}
