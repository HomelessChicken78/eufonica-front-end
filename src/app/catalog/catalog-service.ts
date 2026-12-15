import { Injectable, signal } from '@angular/core';
import { SongService } from './songs/song-service';
import { AlbumService } from './albums/album-service';
import { ArtistService } from './artists/artist-service';
import { PlaylistService } from './playlists/playlist-service';

@Injectable({
  providedIn: 'root',
})
export class CatalogService {
  private readonly selectedTabIndex = signal(0);
  readonly selectedTabIndex$ = this.selectedTabIndex.asReadonly();

  constructor(
    private songs: SongService,
    private albums: AlbumService,
    private artists: ArtistService,
    private playlists: PlaylistService,
  ) {}

  setSelectedTabIndex(index: number): void {
    this.selectedTabIndex.set(index);
  }

  runSearches(term: string, tabIndex: number) {
    const pageSize = tabIndex === 0 ? 5 : 50;

    return {
      songs:
        tabIndex === 0 || tabIndex === 1
          ? this.songs.search({ title: term }, undefined, pageSize)
          : undefined,
      playlists:
        tabIndex === 0 || tabIndex === 2
          ? this.playlists.search({ name: term }, undefined, pageSize)
          : undefined,
      artists:
        tabIndex === 0 || tabIndex === 3
          ? this.artists.search({ name: term }, pageSize)
          : undefined,
      albums:
        tabIndex === 0 || tabIndex === 4 ? this.albums.search({ name: term }, undefined, pageSize) : undefined,
    };
  }
}
