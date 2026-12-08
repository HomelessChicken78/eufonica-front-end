import { Component, input } from '@angular/core';
import { SongShort } from '../models/song-short';
import { SongCard } from '../song-card/song-card';

@Component({
  selector: 'eufonica-song-list',
  imports: [SongCard],
  templateUrl: './song-list.html',
  styleUrl: './song-list.css',
})
export class SongList {
  songs = input<SongShort[]>([]);
  likedSongIds = input<Set<string>>(new Set());
}
