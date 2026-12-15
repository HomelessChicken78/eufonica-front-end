import { Component, computed, input, output } from '@angular/core';
import { AlbumShort } from '../models/album-short';
import { Router } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-album-card',
  imports: [MatIcon, MatTooltip, TranslatePipe],
  templateUrl: './album-card.html',
  styleUrl: './album-card.css',
})
export class AlbumCard {
  album = input.required<AlbumShort>();
  isOwner = input(false);

  deleteClicked = output<string>();

  protected readonly artistNames = computed(() => this.album().artistNames.join(', '));

  constructor(private router: Router) {}

  onCardClick(): void {
    this.router.navigate(['/albums', this.album().id]);
  }

  onDeleteClick(e: MouseEvent): void {
    e.stopPropagation();
    this.deleteClicked.emit(this.album().id);
  }
}
