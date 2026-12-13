import { Component, signal } from '@angular/core';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { notFutureDateValidator } from '../../../shared/validators/date-validators';
import { Auth } from '../../../auth/auth';
import { Router } from '@angular/router';
import { ArtistRequestsService } from '../artist-requests-service';
import { SendNewArtistRequest } from '../models/send-new-artist-request';

const NAME_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9_ ]{1,18}[A-Za-z0-9_]$/;

@Component({
  selector: 'eufonica-new-artist-form',
  imports: [
    BackButton,
    MatButton,
    MatCard,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatProgressSpinner,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './new-artist-form.html',
  styleUrl: './new-artist-form.css',
})
export class NewArtistForm {
  sendRequestForm = new FormGroup({
    titleControl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20), Validators.pattern(NAME_PATTERN)],
    }),
    foundationDateControl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notFutureDateValidator()],
    }),
  });

  private readonly isSubmitting = signal(false);
  protected readonly isSubmitting$ = this.isSubmitting.asReadonly();

  protected readonly canSubmit = (): boolean =>
    this.sendRequestForm.controls.titleControl.valid &&
    this.sendRequestForm.controls.foundationDateControl.valid &&
    !this.isSubmitting();

  constructor(
    protected auth: Auth,
    private requestService: ArtistRequestsService,
    private router: Router,
  ) {}

  onSubmit(): void {
    if (!this.canSubmit()) return;

    const request: SendNewArtistRequest = {
      requestedName: this.sendRequestForm.controls.titleControl.value.trim(),
      requestedFoundationDate: this.sendRequestForm.controls.foundationDateControl.value,
    };

    this.isSubmitting.set(true);
    this.requestService.sendNewArtistRequest(request).subscribe({
      next: (song) => {
        this.isSubmitting.set(false);
        this.router.navigate(['/artists/requests/me']);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
