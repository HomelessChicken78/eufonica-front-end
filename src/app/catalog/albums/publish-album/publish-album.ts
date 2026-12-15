import { Component, effect, signal } from '@angular/core';
import { BackButton } from '../../../shared/components/back-button/back-button';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
import { notFutureDateValidator } from '../../../shared/validators/date-validators';
import { ArtistShort } from '../../artists/models/artist-short';
import { SongService } from '../../songs/song-service';
import { SongShort } from '../../songs/models/song-short';
import { ArtistService } from '../../artists/artist-service';
import { Auth } from '../../../auth/auth';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, Observable, of, startWith, switchMap } from 'rxjs';
import { AlbumCreationRequest } from '../models/album-creation-request';
import { AlbumService } from '../album-service';
import { MatChip, MatChipRemove, MatChipSet } from '@angular/material/chips';
import { PageResponse } from '../../../core/models/page-response';

const NAME_PATTERN = /^\S(?:.*\S)?$/;

@Component({
  selector: 'eufonica-publish-album',
  imports: [
    BackButton,
    FormsModule,
    MatButton,
    MatCard,
    MatError,
    MatFormField,
    MatIcon,
    MatInput,
    MatLabel,
    MatProgressSpinner,
    ReactiveFormsModule,
    TranslatePipe,
    MatChipSet,
    MatChip,
    MatChipRemove,
  ],
  templateUrl: './publish-album.html',
  styleUrl: './publish-album.css',
})
export class PublishAlbum {
  private readonly selectedSongs = signal<SongShort[]>([]);
  protected readonly selectedSongs$ = this.selectedSongs.asReadonly();

  publishAlbumForm = new FormGroup({
    nameControl: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(100),
        Validators.minLength(1),
        Validators.pattern(NAME_PATTERN),
      ],
    }),
    releaseDateControl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notFutureDateValidator()],
    }),
    artistSearchControl: new FormControl('', { nonNullable: true }),
    songSearchControl: new FormControl('', {
      nonNullable: true,
      validators: [
        (): ValidationErrors | null => {
          return this.selectedSongs().length === 0 ? { minLength: true } : null;
        },
      ],
    }),
  });

  private readonly isSubmitting = signal(false);
  protected readonly isSubmitting$ = this.isSubmitting.asReadonly();

  protected readonly canSubmit = (): boolean =>
    this.publishAlbumForm.controls.nameControl.valid &&
    this.publishAlbumForm.controls.releaseDateControl.valid &&
    this.publishAlbumForm.controls.artistSearchControl.valid &&
    this.publishAlbumForm.controls.songSearchControl.valid &&
    !this.isSubmitting();

  private readonly artistResults = signal<ArtistShort[]>([]);
  protected readonly artistResults$ = this.artistResults.asReadonly();
  private readonly isSearchingArtists = signal(false);
  protected readonly isSearchingArtists$ = this.isSearchingArtists.asReadonly();

  private readonly selectedFeatArtists = signal<ArtistShort[]>([]);
  protected readonly selectedFeatArtists$ = this.selectedFeatArtists.asReadonly();

  private readonly songResults = signal<SongShort[]>([]);
  protected readonly songResults$ = this.songResults.asReadonly();
  private readonly isSearchingSongs = signal(false);
  protected readonly isSearchingSongs$ = this.isSearchingSongs.asReadonly();

  constructor(
    private albumService: AlbumService,
    private artistService: ArtistService,
    private songService: SongService,
    protected auth: Auth,
    private router: Router,
  ) {
    effect(() => {
      this.selectedSongs$();
      this.publishAlbumForm.controls.songSearchControl.updateValueAndValidity({
        emitEvent: false,
      });
    });

    this.publishAlbumForm.controls.artistSearchControl.valueChanges
      .pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          if (!term) return of(null);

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

    this.publishAlbumForm.controls.songSearchControl.valueChanges
      .pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => this.searchSongs(term)),
      )
      .subscribe({
        next: (result) => {
          if (result) this.songResults.set(result.content);
          else this.songResults.set([]);
          this.isSearchingSongs.set(false);
        },
        error: () => {
          this.isSearchingSongs.set(false);
        },
      });
  }

  private searchSongs(term: string): Observable<PageResponse<SongShort> | null> {
    if (!term) return of(null);

    this.isSearchingSongs.set(true);

    const ownArtistId = this.auth.affiliatedArtist()?.id;
    const selectedArtistIds = new Set([
      ...(ownArtistId ? [ownArtistId] : []),
      ...this.selectedFeatArtists().map((a) => a.id),
    ]);
    return this.songService.search({ title: term, artistIds: [...selectedArtistIds] });
  }

  private refreshSongSearch(): void {
    const term = this.publishAlbumForm.controls.songSearchControl.value;
    this.searchSongs(term).subscribe({
      next: (result) => {
        if (result) this.songResults.set(result.content);
        else this.songResults.set([]);
        this.isSearchingSongs.set(false);
      },
      error: () => {
        this.isSearchingSongs.set(false);
      },
    });
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;

    const featArtists = [...this.selectedFeatArtists().map((a) => a.id)];

    const request: AlbumCreationRequest = {
      name: this.publishAlbumForm.controls.nameControl.value.trim(),
      originalReleaseDate: this.publishAlbumForm.controls.releaseDateControl.value,
      featuredArtists: featArtists,
      songs: this.selectedSongs().map((s) => s.id),
    };

    this.isSubmitting.set(true);
    this.albumService.create(request).subscribe({
      next: (album) => {
        this.isSubmitting.set(false);

        const ownArtistName = this.auth.affiliatedArtist()?.name;
        const artistNames = [
          ...(ownArtistName ? [ownArtistName] : []),
          ...this.selectedFeatArtists().map((a) => a.name),
        ];
        this.albumService.addOwnAlbum({
          id: album.id,
          name: album.name,
          artistNames,
        });

        this.router.navigate(['/albums/me']);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }

  isArtistFeatured(artistId: string): boolean {
    const ownArtistId = this.auth.affiliatedArtist()?.id;
    return artistId === ownArtistId || this.selectedFeatArtists().some((a) => a.id === artistId);
  }

  onToggleArtist(artist: ArtistShort): void {
    if (artist.id === this.auth.affiliatedArtist()?.id) return;

    this.selectedFeatArtists.update((current) => {
      if (current.some((a) => a.id === artist.id)) {
        return current.filter((a) => a.id !== artist.id);
      }
      return [...current, artist];
    });

    this.removeSongsWithNoSelectedArtist();
    this.refreshSongSearch();
  }

  private removeSongsWithNoSelectedArtist(): void {
    const ownArtistId = this.auth.affiliatedArtist()?.id;
    const selectedArtistIds = new Set([
      ...(ownArtistId ? [ownArtistId] : []),
      ...this.selectedFeatArtists().map((a) => a.id),
    ]);

    this.selectedSongs.update((current) =>
      current.filter((song) => song.creditedArtists.some((a) => selectedArtistIds.has(a.id))),
    );
  }

  isSongSelected(songId: string): boolean {
    return this.selectedSongs().some((s) => s.id === songId);
  }

  onToggleSong(song: SongShort): void {
    this.selectedSongs.update((current) => {
      if (current.some((s) => s.id === song.id)) {
        return current.filter((s) => s.id !== song.id);
      }
      return [...current, song];
    });
  }

  onRemoveSong(songId: string): void {
    this.selectedSongs.update((current) => current.filter((s) => s.id !== songId));
  }
}
