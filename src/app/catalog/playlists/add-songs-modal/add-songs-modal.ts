import { Component, OnDestroy, signal } from '@angular/core';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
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
import { SongSelectRow } from './song-select-row/song-select-row';

@Component({
  selector: 'eufonica-add-songs-modal',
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
  templateUrl: './add-songs-modal.html',
  styleUrl: './add-songs-modal.css',
})
export class AddSongsModal implements OnDestroy {
  searchValue = '';

  private readonly results = signal<SongShort[]>([]);
  protected readonly results$ = this.results.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly selectedIds = signal<Set<string>>(new Set());
  protected readonly selectedIds$ = this.selectedIds.asReadonly();

  private readonly searchInput$ = new Subject<string>();
  readonly searchTermChanged = this.searchInput$.pipe(
    startWith(''),
    debounceTime(100),
    distinctUntilChanged(),
  );

  constructor(
    private dialogRef: MatDialogRef<AddSongsModal>,
    private songService: SongService,
  ) {
    this.searchTermChanged
      .pipe(
        switchMap((term) => {
          this.isLoading.set(true);
          return this.songService.search({ title: term || null });
        }),
      )
      .subscribe({
        next: (result) => {
          this.results.set(result.content);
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
    return this.selectedIds().has(songId);
  }

  onToggle(songId: string): void {
    this.selectedIds.update((current) => {
      const updated = new Set(current);
      if (updated.has(songId)) {
        updated.delete(songId);
      } else {
        updated.add(songId);
      }
      return updated;
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    this.dialogRef.close([...this.selectedIds()]);
  }

  ngOnDestroy(): void {
    this.searchInput$.complete();
  }
}
