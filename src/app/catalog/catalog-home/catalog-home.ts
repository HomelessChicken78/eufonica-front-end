import { Component, OnDestroy } from '@angular/core';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Observable, Subject, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { MatTab, MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { NgxMatToastService } from 'ngx-mat-toast';
import { CatalogService } from '../catalog-service';
import { combineLatest } from 'rxjs';
import { SongList } from '../songs/song-list/song-list';
import { PlaylistList } from '../playlists/playlist-list/playlist-list';
import { ArtistList } from '../artists/artist-list/artist-list';
import { AlbumList } from '../albums/album-list/album-list';
import { CatalogSection } from '../catalog-section/catalog-section';
import { switchMap } from 'rxjs/operators';
import { LikeService } from '../../engagement/likes/like-service';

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
  readonly tabChanged: Observable<number>;

  get selectedTabIndex(): number {
    return this.catalogService.selectedTabIndex$();
  }

  private readonly searchInput$ = new Subject<string>();
  readonly searchTermChanged = this.searchInput$.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
  );
  searchValue = '';

  constructor(
    private catalogService: CatalogService,
    public likeService: LikeService,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {
    this.tabChanged = this.selectedTabIndex$.pipe(startWith(this.catalogService.selectedTabIndex$()));

    combineLatest({ term: this.searchTermChanged, tab: this.tabChanged }).subscribe(
      ({ term, tab }) => {
        const searches = this.catalogService.runSearches(term, tab);

        if (searches.songs !== undefined)
          searches.songs
            .pipe(
              switchMap((result) => {
                const ids = result.content.map((s) => s.id);
                return this.likeService.checkLikedSongs(ids);
              }),
            )
            .subscribe();

        if (searches.playlists !== undefined)
          searches.playlists
            .pipe(
              switchMap((result) => {
                const ids = result.content.map((p) => p.id);
                return this.likeService.checkLikedPlaylists(ids);
              }),
            )
            .subscribe();

        if (searches.artists !== undefined)
          searches.artists.subscribe();

        if (searches.albums !== undefined)
          searches.albums.subscribe();
      },
    );
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    this.searchInput$.next(value);
  }

  onTabChange(e: MatTabChangeEvent) {
    this.catalogService.setSelectedTabIndex(e.index);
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
