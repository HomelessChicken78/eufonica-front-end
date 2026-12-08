import { Component, input } from '@angular/core';
import { PlaylistShort } from '../models/playlist-short';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-playlist-card',
  imports: [TranslatePipe],
  templateUrl: './playlist-card.html',
  styleUrl: './playlist-card.css',
})
export class PlaylistCard {
  playlist = input.required<PlaylistShort>();
}
