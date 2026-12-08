import { Component, input } from '@angular/core';
import { PlaylistShort } from '../models/playlist-short';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'eufonica-playlist-card',
  imports: [MatIcon, TranslatePipe, MatTooltip],
  templateUrl: './playlist-card.html',
  styleUrl: './playlist-card.css',
})
export class PlaylistCard {
  playlist = input.required<PlaylistShort>();
}
