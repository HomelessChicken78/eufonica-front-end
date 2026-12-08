import { Component, input } from '@angular/core';
import { PlaylistCard } from '../playlist-card/playlist-card';
import { PlaylistShort } from '../models/playlist-short';

@Component({
  selector: 'eufonica-playlist-list',
  imports: [PlaylistCard],
  templateUrl: './playlist-list.html',
  styleUrl: './playlist-list.css',
})
export class PlaylistList {
  playlists = input<PlaylistShort[]>([]);
}
