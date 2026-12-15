import { Component, computed, input } from '@angular/core';
import { PlaylistCard } from '../playlist-card/playlist-card';
import { PlaylistShort } from '../models/playlist-short';
import { PlaylistService } from '../playlist-service';
import { LikeService } from '../../../engagement/likes/like-service';

@Component({
  selector: 'eufonica-playlist-list',
  imports: [PlaylistCard],
  templateUrl: './playlist-list.html',
  styleUrl: './playlist-list.css',
})
export class PlaylistList {
  constructor(
    private playlistService: PlaylistService,
    public likeService: LikeService,
  ) {}

  playlists = computed(() => this.playlistService.playlistResults$()?.content ?? []);
}
