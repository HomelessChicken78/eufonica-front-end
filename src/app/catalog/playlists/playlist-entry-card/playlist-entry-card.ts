import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { PlaylistEntry } from '../models/playlist-entry';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'eufonica-playlist-entry-card',
  imports: [MatIcon, TranslatePipe, MatTooltip],
  templateUrl: './playlist-entry-card.html',
  styleUrl: './playlist-entry-card.css',
})
export class PlaylistEntryCard {
  entry = input.required<PlaylistEntry>();
}
