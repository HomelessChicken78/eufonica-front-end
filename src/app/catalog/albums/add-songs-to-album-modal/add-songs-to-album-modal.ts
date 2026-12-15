import { Component, Inject, OnDestroy, signal } from '@angular/core';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Subject, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { SongService } from '../../songs/song-service';
import { SongShort } from '../../songs/models/song-short';
import { SongSelectRow } from '../../playlists/add-songs-modal/song-select-row/song-select-row';

export interface AddSongsToAlbumModalData {
  artistIds: string[];
  excludedSongIds: string[];
}

@Component({
  selector: 'eufonica-add-songs-to-album-modal',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormField,
    MatInput,
    MatSuffix,
    MatIcon,
    MatProgressSpinner,
    FormsModule,
    TranslatePipe,
    SongSelectRow,
  ],
  templateUrl: './add-songs-to-album-modal.html',
  styleUrl: './add-songs-to-album-modal.css',
})
export class AddSongsToAlbumModal implements OnDestroy {
  searchValue = '';

  private readonly results = signal<SongShort[]>([]);
  protected readonly results$ = this.results.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly selectedSongs = signal<Map<string, SongShort>>(new Map());
  protected readonly selectedSongs$ = this.selectedSongs.asReadonly();

  private readonly searchInput$ = new Subject<string>();
  readonly searchTermChanged = this.searchInput$.pipe(
    startWith(''),
    debounceTime(100),
    distinctUntilChanged(),
  );

  constructor(
    private dialogRef: MatDialogRef<AddSongsToAlbumModal>,
    private songService: SongService,
    @Inject(MAT_DIALOG_DATA) public data: AddSongsToAlbumModalData,
  ) {
    this.searchTermChanged
      .pipe(
        switchMap((term) => {
          this.isLoading.set(true);
          return this.songService.search({ title: term || null, artistIds: this.data.artistIds });
        }),
      )
      .subscribe({
        next: (result) => {
          this.results.set(
            result.content.filter((song) => !this.data.excludedSongIds.includes(song.id)),
          );
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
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

  isSelected(songId: string): boolean {
    return this.selectedSongs().has(songId);
  }

  onToggle(songId: string): void {
    this.selectedSongs.update((current) => {
      const updated = new Map(current);
      if (updated.has(songId)) {
        updated.delete(songId);
      } else {
        const song = this.results().find((s) => s.id === songId);
        if (song) updated.set(songId, song);
      }
      return updated;
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    this.dialogRef.close([...this.selectedSongs().values()]);
  }

  ngOnDestroy(): void {
    this.searchInput$.complete();
  }
}
