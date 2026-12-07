import { Component, OnDestroy } from '@angular/core';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { translate, TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { MatTab, MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { NgxMatToastService } from 'ngx-mat-toast';
import { CatalogService } from '../catalog-service';
import { combineLatest } from 'rxjs';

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

  constructor(
    private catalogService: CatalogService,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {
    combineLatest({ term: this.searchTermChanged, tab: this.tabChanged }).subscribe(
      ({ term, tab }) => {
        const searches = this.catalogService.runSearches(term, tab);

        if (searches.songs !== undefined)
          searches.songs.subscribe({
            next: (result) => console.log(result),
            error: (error) =>
              this.toast.error(
                translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.songs').toLowerCase(),
                }),
              ),
          });

        if (searches.playlists !== undefined)
          searches.playlists.subscribe({
            next: (result) => console.log(result),
            error: (error) =>
              this.toast.error(
                translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.playlists').toLowerCase(),
                }),
              ),
          });

        if (searches.artists !== undefined)
          searches.artists.subscribe({
            next: (result) => console.log(result),
            error: (error) =>
              this.toast.error(
                translate.instant('shared.errorMessages.unexpectedSearch', {
                  resource: translate.instant('catalog.artists').toLowerCase(),
                }),
              ),
          });

        if (searches.albums !== undefined)
          searches.albums.subscribe({
            next: (result) => console.log(result),
            error: (error) =>
              this.toast.error(
                translate.instant('shared.errorMessages.unexpectedSearch', {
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
