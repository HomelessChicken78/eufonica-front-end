import { Component, input } from '@angular/core';
import { PlaylistShort } from '../models/playlist-short';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'eufonica-playlist-card',
  imports: [MatIcon],
  templateUrl: './playlist-card.html',
  styleUrl: './playlist-card.css',
})
export class PlaylistCard {
  playlist = input.required<PlaylistShort>();
}
