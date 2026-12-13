import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, of, startWith, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { ArtistRequestsService } from '../artist-requests-service';
import { ArtistService } from '../../../catalog/artists/artist-service';
import { ArtistShort } from '../../../catalog/artists/models/artist-short';
import { SendExistingArtistRequest } from '../models/send-existing-artist-request';

@Component({
  selector: 'eufonica-existing-artist-form',
  imports: [
    BackButton,
    MatButton,
    MatCard,
    MatFormField,
    MatIcon,
    MatInput,
    MatLabel,
    MatProgressSpinner,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './existing-artist-form.html',
  styleUrl: './existing-artist-form.css',
})
export class ExistingArtistForm {
  sendRequestForm = new FormGroup({
    artistSearchControl: new FormControl('', { nonNullable: true }),
  });

  private readonly artistResults = signal<ArtistShort[]>([]);
  protected readonly artistResults$ = this.artistResults.asReadonly();
  private readonly isSearchingArtists = signal(false);
  protected readonly isSearchingArtists$ = this.isSearchingArtists.asReadonly();

  private readonly selectedArtist = signal<ArtistShort | null>(null);
  protected readonly selectedArtist$ = this.selectedArtist.asReadonly();

  private readonly isSubmitting = signal(false);
  protected readonly isSubmitting$ = this.isSubmitting.asReadonly();

  protected readonly canSubmit = (): boolean =>
    this.selectedArtist() !== null && !this.isSubmitting();

  constructor(
    private artistService: ArtistService,
    private requestService: ArtistRequestsService,
    private router: Router,
  ) {
    this.sendRequestForm.controls.artistSearchControl.valueChanges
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
  }

  isArtistSelected(artistId: string): boolean {
    return this.selectedArtist()?.id === artistId;
  }

  onToggleArtist(artist: ArtistShort): void {
    this.selectedArtist.update((current) => (current?.id === artist.id ? null : artist));
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;

    const artist = this.selectedArtist();
    if (!artist) return;

    const request: SendExistingArtistRequest = {
      artistId: artist.id,
    };

    this.isSubmitting.set(true);
    this.requestService.sendExistingArtistRequest(request).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/artists/requests/me']);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
