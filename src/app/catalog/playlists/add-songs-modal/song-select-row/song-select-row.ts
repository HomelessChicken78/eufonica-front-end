import { Component, computed, input, output } from '@angular/core';
import { SongShort } from '../../../songs/models/song-short';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'eufonica-song-select-row',
  imports: [MatIcon],
  templateUrl: './song-select-row.html',
  styleUrl: './song-select-row.css',
})
export class SongSelectRow {
  song = input.required<SongShort>();
  isSelected = input.required<boolean>();

  toggled = output<string>();

  protected readonly artistNames = computed(() =>
    this.song().creditedArtists.map((a) => a.name).join(', '),
  );

  onToggle(): void {
    this.toggled.emit(this.song().id);
  }
}
