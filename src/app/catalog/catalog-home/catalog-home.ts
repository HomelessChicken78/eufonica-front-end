import { Component, OnDestroy } from '@angular/core';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { translate, TranslatePipe } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { MatTab, MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { SongService } from '../songs/song-service';
import { PlaylistService } from '../playlists/playlist-service';

@Component({
  selector: 'app-catalog-home',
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
  ],
  templateUrl: './catalog-home.html',
  styleUrl: './catalog-home.css',
})
export class CatalogHome implements OnDestroy {
  searchValue = '';
  protected readonly translate = translate;

  protected selectedTabIndex = 0;

  private readonly searchInput$ = new Subject<string>();

  readonly searchTermChanged = this.searchInput$.pipe(debounceTime(300), distinctUntilChanged());

  constructor(
    songService: SongService,
    playlistService: PlaylistService
  ) {
    this.searchTermChanged.subscribe((term) => {
      songService.search({"title": term})
        .subscribe({
          next: value => console.log(value)
        })

      playlistService.search({"name": term})
        .subscribe({
          next: value => console.log(value)
        })
    });
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    this.searchInput$.next(value);
  }

  clearSearch(): void {
    this.searchValue = '';
    this.searchInput$.next('');
  }

  ngOnDestroy(): void {
    this.searchInput$.complete();
  }
}
