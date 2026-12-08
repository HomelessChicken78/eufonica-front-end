import { Component, input } from '@angular/core';
import { AlbumShort } from '../models/album-short';

@Component({
  selector: 'eufonica-album-card',
  imports: [],
  templateUrl: './album-card.html',
  styleUrl: './album-card.css',
})
export class AlbumCard {
  album = input.required<AlbumShort>();
}
