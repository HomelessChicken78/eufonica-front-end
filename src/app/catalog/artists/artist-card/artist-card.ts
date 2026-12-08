import { Component, input } from '@angular/core';
import { ArtistShort } from '../models/artist-short';

@Component({
  selector: 'artist-card',
  imports: [],
  templateUrl: './artist-card.html',
  styleUrl: './artist-card.css',
})
export class ArtistCard {
  artist = input.required<ArtistShort>();
}
