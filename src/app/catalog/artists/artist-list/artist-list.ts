import { Component, computed, input } from '@angular/core';
import { ArtistShort } from '../models/artist-short';
import { ArtistCard } from '../artist-card/artist-card';
import { ArtistService } from '../artist-service';

@Component({
  selector: 'eufonica-artist-list',
  imports: [ArtistCard],
  templateUrl: './artist-list.html',
  styleUrl: './artist-list.css',
})
export class ArtistList {
  constructor(private artistService: ArtistService) {}

  artists = computed(() => this.artistService.artistResults$()?.content ?? []);
}
