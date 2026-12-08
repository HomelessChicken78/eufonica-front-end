import { Component, input } from '@angular/core';
import { ArtistShort } from '../models/artist-short';
import { ArtistCard } from '../artist-card/artist-card';

@Component({
  selector: 'eufonica-artist-list',
  imports: [ArtistCard],
  templateUrl: './artist-list.html',
  styleUrl: './artist-list.css',
})
export class ArtistList {
  artists = input<ArtistShort[]>([]);
}
