import { Component, computed, input } from '@angular/core';
import { AlbumShort } from '../models/album-short';
import { Router } from '@angular/router';

@Component({
  selector: 'eufonica-album-card',
  imports: [],
  templateUrl: './album-card.html',
  styleUrl: './album-card.css',
})
export class AlbumCard {
  album = input.required<AlbumShort>();

  protected readonly artistNames = computed(() => this.album().artistNames.join(', '));

  constructor(private router: Router) {}

  onCardClick(): void {
    this.router.navigate(['/albums', this.album().id]);
  }
}
