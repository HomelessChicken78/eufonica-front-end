import { Component, computed, signal } from '@angular/core';
import { SongService } from '../song-service';
import { SongShort } from '../models/song-short';
import { SongCard } from '../song-card/song-card';
import { LikeService } from '../../likes/like-service';
import { Auth } from '../../../auth/auth';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, Subject, debounceTime, distinctUntilChanged, startWith, switchMap } from 'rxjs';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { Router } from '@angular/router';
import { AddCard } from '../../../shared/components/add-card/add-card';

@Component({
  selector: 'eufonica-my-songs',
  imports: [
    SongCard,
    MatProgressSpinner,
    MatButton,
    MatIcon,
    MatFormField,
    MatInput,
    MatSuffix,
    FormsModule,
    TranslatePipe,
    BackButton,
    MatIconButton,
    AddCard,
  ],
  templateUrl: './my-songs.html',
  styleUrl: './my-songs.css',
})
export class MySongs {
  searchValue = '';

  private readonly ownedSongs = signal<SongShort[]>([]);
  protected readonly ownedSongs$ = this.ownedSongs.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage < this.totalPages());

  currentPage = 1;

  private readonly searchInput$ = new Subject<string>();
  readonly searchTermChanged = this.searchInput$.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
  );

  constructor(
    private songService: SongService,
    public likeService: LikeService,
    private auth: Auth,
    private router: Router,
  ) {
    if (!auth.isArtist) this.router.navigate(['/']);
    if (!auth.affiliatedArtist) this.router.navigate(['/']);
    this.searchTermChanged.pipe(switchMap((term) => this.fetchPage(1, false, term))).subscribe();
  }

  private fetchPage(pageNumber: number, append: boolean, title: string) {
    this.isLoading.set(true);

    const art = this.auth.affiliatedArtist();
    if (!art) return EMPTY;

    return this.songService
      .search(
        {
          title: title || null,
          artistOwnerName: art.name,
        },
        undefined,
        undefined,
        pageNumber,
      )
      .pipe(
        switchMap((result) => {
          this.currentPage = result.currentPage;
          this.totalPages.set(result.totalPages);
          this.isLoading.set(false);
          this.ownedSongs.update((prev) =>
            append ? [...prev, ...result.content] : result.content,
          );
          return this.likeService.checkLikedSongs(result.content.map((song) => song.id));
        }),
        catchError(() => {
          this.isLoading.set(false);
          return EMPTY;
        }),
      );
  }

  onSearchChange(value: string): void {
    this.searchValue = value;
    this.searchInput$.next(value);
  }

  clearSearch(): void {
    this.searchValue = '';
    this.searchInput$.next('');
  }

  loadMore(): void {
    if (!this.hasMorePages()) return;
    this.fetchPage(this.currentPage + 1, true, this.searchValue);
  }

  onPublishClick() {
    this.router.navigate(['/songs/publish']);
  }
}
