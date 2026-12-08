import { Component, input } from '@angular/core';
import { SongShort } from '../models/song-short';
import { SongCard } from '../song-card/song-card';
import { LikeService } from '../../likes/like-service';

@Component({
  selector: 'eufonica-song-list',
  imports: [SongCard],
  templateUrl: './song-list.html',
  styleUrl: './song-list.css',
})
export class SongList {
  constructor(public likeService: LikeService) {}
  songs = input<SongShort[]>([]);
}
