import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { SongService } from '../song-service';
import { Auth } from '../../../auth/auth';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { PublishSongRequest } from '../models/publish-song-request';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatIcon } from '@angular/material/icon';
import { notFutureDateValidator } from '../../../shared/validators/date-validators';
import { ArtistShort } from '../../artists/models/artist-short';
import { ArtistService } from '../../artists/artist-service';
import { debounceTime, distinctUntilChanged, switchMap, of, startWith } from 'rxjs';

const NAME_PATTERN = /^$|^(?!.*[\\{}^`[\]<>|])\S(?:.*\S)?$/;

@Component({
  selector: 'eufonica-publish-song',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatButton,
    MatCardModule,
    TranslatePipe,
    BackButton,
    MatProgressSpinner,
    MatIcon,
    MatIconButton,
  ],
  templateUrl: './publish-song.html',
  styleUrl: './publish-song.css',
})
export class PublishSong {
  publishSongForm = new FormGroup({
    titleControl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(50), Validators.pattern(NAME_PATTERN)],
    }),
    publishedDateControl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notFutureDateValidator()],
    }),
    artistSearchControl: new FormControl('', { nonNullable: true }),
  });

  private readonly audioFile = signal<File | null>(null);
  protected readonly audioFile$ = this.audioFile.asReadonly();

  private readonly isSubmitting = signal(false);
  protected readonly isSubmitting$ = this.isSubmitting.asReadonly();

  protected readonly canSubmit = (): boolean =>
    this.publishSongForm.controls.titleControl.valid &&
    this.publishSongForm.controls.publishedDateControl.valid &&
    this.audioFile() !== null &&
    this.publishSongForm.controls.artistSearchControl.valid &&
    !this.isSubmitting();

  private readonly artistResults = signal<ArtistShort[]>([]);
  protected readonly artistResults$ = this.artistResults.asReadonly();
  private readonly isSearchingArtists = signal(false);
  protected readonly isSearchingArtists$ = this.isSearchingArtists.asReadonly();

  private readonly selectedCreditedArtists = signal<ArtistShort[]>([]);
  protected readonly selectedCreditedArtists$ = this.selectedCreditedArtists.asReadonly();

  constructor(
    private songService: SongService,
    private artistService: ArtistService,
    protected auth: Auth,
    private router: Router,
  ) {
    this.publishSongForm.controls.artistSearchControl.valueChanges
      .pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          if (!term)
            return of(null);

          this.isSearchingArtists.set(true);
          return this.artistService.search({ name: term });
        }),
      )
      .subscribe({
        next: (result) => {
          if (result) this.artistResults.set(result.content);
          else this.artistResults.set([]);
          this.isSearchingArtists.set(false);
        },
        error: () => {
          this.isSearchingArtists.set(false);
        },
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.audioFile.set(input.files?.[0] ?? null);
  }

  clearFile(): void {
    this.audioFile.set(null);
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;

    const audio = this.audioFile();
    if (!audio) return;

    const ownArtistId = this.auth.affiliatedArtist()?.id;
    const creditedArtists = [
      ...(ownArtistId ? [ownArtistId] : []),
      ...this.selectedCreditedArtists().map((a) => a.id),
    ];

    const request: PublishSongRequest = {
      title: this.publishSongForm.controls.titleControl.value.trim(),
      publishedDate: this.publishSongForm.controls.publishedDateControl.value,
      creditedArtists,
    };

    this.isSubmitting.set(true);
    this.songService.publishSong(request, audio).subscribe({
      next: (song) => {
        this.isSubmitting.set(false);

        // SongResponseDTO (the POST /songs response) doesn't carry creditedArtistsIds either
        // (see SongMapper on the backend), so song-view can't resolve the credited artists'
        // names from the response alone. They're already known client-side (selected in this
        // form), so pass them along the same way ownArtist is passed.
        const ownArtist = this.auth.affiliatedArtist();
        const creditedArtists = this.selectedCreditedArtists();
        this.router.navigate(['/songs', song.id], { state: { song, ownArtist, creditedArtists } });
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }

  isArtistCredited(artistId: string): boolean {
    const ownArtistId = this.auth.affiliatedArtist()?.id;
    return (
      artistId === ownArtistId || this.selectedCreditedArtists().some((a) => a.id === artistId)
    );
  }

  onToggleArtist(artist: ArtistShort): void {
    if (artist.id === this.auth.affiliatedArtist()?.id) return;

    this.selectedCreditedArtists.update((current) => {
      if (current.some((a) => a.id === artist.id)) {
        return current.filter((a) => a.id !== artist.id);
      }
      return [...current, artist];
    });
  }
}
