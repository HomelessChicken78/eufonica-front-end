import { Component, signal } from '@angular/core';
import { PlaylistService } from '../playlist-service';
import { PlaylistShort } from '../models/playlist-short';

@Component({
  selector: 'eufonica-my-playlists',
  imports: [],
  templateUrl: './my-playlists.html',
  styleUrl: './my-playlists.css',
})
export class MyPlaylists {
  private readonly ownedPlaylistsLoaded = signal<PlaylistShort[] | null>(null);
  protected readonly ownedPlaylistsLoaded$ = this.ownedPlaylistsLoaded.asReadonly();

  constructor(private playlistService: PlaylistService) {

  }
}
