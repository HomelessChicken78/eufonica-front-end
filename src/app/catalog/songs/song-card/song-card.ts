import { Component, input } from '@angular/core';
import { SongShort } from '../models/song-short';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'eufonica-song-card',
  imports: [MatIcon],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css',
})
export class SongCard {
  song = input.required<SongShort>();
}
