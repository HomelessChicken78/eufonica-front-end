import { Component, input } from '@angular/core';
import { ArtistShort } from '../models/artist-short';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'artist-card',
  imports: [TranslatePipe],
  templateUrl: './artist-card.html',
  styleUrl: './artist-card.css',
})
export class ArtistCard {
  artist = input.required<ArtistShort>();
}
