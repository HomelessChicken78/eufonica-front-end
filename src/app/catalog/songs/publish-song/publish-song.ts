import { Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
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

const NAME_PATTERN = /^$|^(?!.*[\\{}^`[\]<>|])\S(?:.*\S)?$/;

@Component({
  selector: 'eufonica-publish-song',
  imports: [
    ReactiveFormsModule,
    FormsModule,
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
  });

  private readonly audioFile = signal<File | null>(null);
  protected readonly audioFile$ = this.audioFile.asReadonly();

  private readonly isSubmitting = signal(false);
  protected readonly isSubmitting$ = this.isSubmitting.asReadonly();

  protected readonly canSubmit = (): boolean =>
    this.publishSongForm.controls.titleControl.valid &&
    this.publishSongForm.controls.publishedDateControl.valid &&
    this.audioFile() !== null &&
    !this.isSubmitting();

  constructor(
    private songService: SongService,
    protected auth: Auth,
    private router: Router,
  ) {}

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
    const creditedArtists: string[] = ownArtistId ? [ownArtistId] : [];

    const request: PublishSongRequest = {
      title: this.publishSongForm.controls.titleControl.value.trim(),
      publishedDate: this.publishSongForm.controls.publishedDateControl.value,
      creditedArtists,
    };

    this.isSubmitting.set(true);
    this.songService.publishSong(request, audio).subscribe({
      next: (song) => {
        this.isSubmitting.set(false);
        this.router.navigate(['/songs', song.id]);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
