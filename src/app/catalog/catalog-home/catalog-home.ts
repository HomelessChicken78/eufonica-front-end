import { Component, OnDestroy, signal } from '@angular/core';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { MatTab, MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { NgxMatToastService } from 'ngx-mat-toast';
import { CatalogService } from '../catalog-service';
import { combineLatest } from 'rxjs';
import { PageResponse } from '../../core/models/page-response';
import { SongShort } from '../songs/models/song-short';
import { PlaylistShort } from '../playlists/models/playlist-short';
import { ArtistShort } from '../artists/models/artist-short';
import { AlbumShort } from '../albums/models/album-short';
import { SongList } from '../songs/song-list/song-list';
import { PlaylistList } from '../playlists/playlist-list/playlist-list';
import { ArtistList } from '../artists/artist-list/artist-list';
import { AlbumList } from '../albums/album-list/album-list';
import { CatalogSection } from '../catalog-section/catalog-section';
import { switchMap } from 'rxjs/operators';
import { LikeService } from '../likes/like-service';

@Component({
  selector: 'eufonica-app-catalog-home',
  imports: [
    MatFormField,
    MatInput,
    MatIcon,
    MatSuffix,
    MatButtonModule,
    FormsModule,
    TranslatePipe,
    MatTabGroup,
    MatTab,
    SongList,
    PlaylistList,
    ArtistList,
    AlbumList,
    CatalogSection,
  ],
  templateUrl: './catalog-home.html',
  styleUrl: './catalog-home.css',
})
export class CatalogHome implements OnDestroy {
  protected selectedTabIndex$ = new Subject<number>();
  readonly tabChanged = this.selectedTabIndex$.pipe(startWith(0));
  selectedTabIndex = 0;

  private readonly searchInput$ = new Subject<string>();
  readonly searchTermChanged = this.searchInput$.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
  );
  searchValue = '';

  songResults = signal<PageResponse<SongShort> | null>(null);
  likedSongIds = signal<Set<string>>(new Set());
  playlistResults = signal<PageResponse<PlaylistShort> | null>(null);
  likedPlaylistIds = signal<Set<string>>(new Set());
  artistResults = signal<PageResponse<ArtistShort> | null>(null);
  albumResults = signal<PageResponse<AlbumShort> | null>(null);

  constructor(
    private catalogService: CatalogService,
    private likeService: LikeService,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {
    combineLatest({ term: this.searchTermChanged, tab: this.tabChanged }).subscribe(
      ({ term, tab }) => {
        const searches = this.catalogService.runSearches(term, tab);

        if (searches.songs !== undefined)
          searches.songs
            .pipe(
              switchMap((result) => {
                this.songResults.set(result);
                const ids = result.content.map((s) => s.id);
                return this.likeService.checkLikedSongs(ids);
              }),
            )
            .subscribe({
              next: (likedIds) => {
                this.likedSongIds.set(new Set(likedIds));
              },
            });

        if (searches.playlists !== undefined)
          searches.playlists.subscribe({
            next: (result) => this.playlistResults.set(result),
            error: () =>
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.playlists').toLowerCase(),
                }),
              ),
          });

        if (searches.artists !== undefined)
          searches.artists.subscribe({
            next: (result) => this.artistResults.set(result),
            error: () =>
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.artists').toLowerCase(),
                }),
              ),
          });

        if (searches.albums !== undefined)
          searches.albums.subscribe({
            next: (result) => this.albumResults.set(result),
            error: () =>
              this.toast.error(
                this.translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.albums').toLowerCase(),
                }),
              ),
          });
      },
    );
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    this.searchInput$.next(value);
  }

  onTabChange(e: MatTabChangeEvent) {
    this.selectedTabIndex = e.index;
    this.selectedTabIndex$.next(e.index);
  }

  clearSearch(): void {
    this.searchValue = '';
    this.searchInput$.next('');
  }

  ngOnDestroy(): void {
    this.searchInput$.complete();
  }
}
