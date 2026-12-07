import { Component, input } from '@angular/core';
import { SongShort } from '../models/song-short';

@Component({
  selector: 'app-song-list',
  imports: [],
  templateUrl: './song-list.html',
  styleUrl: './song-list.css',
})
export class SongList {
  songs = input<SongShort[]>([]);
}
