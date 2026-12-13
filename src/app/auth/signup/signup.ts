import { Component, signal } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormField, MatInput, MatLabel, MatError } from '@angular/material/input';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { NgxMatToastService } from 'ngx-mat-toast';
import { SignupRequest } from '../models/signup-request';
import { GeneralErrorResponse } from '../../core/models/general-error-response';
import { finalize } from 'rxjs';
import { Router } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'eufonica-signup',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    TranslatePipe,
    MatButton,
    MatError,
    MatIcon,
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  signupForm = new FormGroup({
    displayName: new FormControl('', [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(20),
      Validators.pattern(/^\w*$/),
    ]),
    firstName: new FormControl('', [
      Validators.minLength(2),
      Validators.maxLength(20),
      Validators.pattern(/^\p{L}*$/u),
    ]),
    middleName: new FormControl('', [
      Validators.minLength(2),
      Validators.maxLength(20),
      Validators.pattern(/^\p{L}*$/u),
    ]),
    lastName: new FormControl('', [
      Validators.minLength(2),
      Validators.maxLength(20),
      Validators.pattern(/^\p{L}*$/u),
    ]),
  });

  isSubmitting = signal(false);

  constructor(
    private http: HttpClient,
    private auth: Auth,
    private router: Router,
    private toast: NgxMatToastService,
    private translate: TranslateService,
  ) {}

  onSubmit() {
    if (this.signupForm.valid) {
      this.isSubmitting.set(true);

      const request: SignupRequest = {
        displayName: this.signupForm.value.displayName!,
        firstName: this.signupForm.value.firstName || undefined,
        middleName: this.signupForm.value.middleName || undefined,
        lastName: this.signupForm.value.lastName || undefined,
      };

      this.http
        .post('/auth/signup', request)
        .pipe(
          finalize(() => {
            this.isSubmitting.set(false);
          }),
        )
        .subscribe({
          next: () => {
            this.auth.refreshSession().then(() => {
              this.router.navigate(['/']);
            });
          },
          error: (err: HttpErrorResponse) => {
            const body = err.error as GeneralErrorResponse | null;
            const reason = body?.reason;

            switch (reason) {
              case 'RESERVED_DISPLAY_NAME':
                this.toast.error(
                  this.translate.instant('auth.loginForm.errorMessages.reservedDisplayName', {
                    displayName: this.signupForm.value.displayName,
                  }),
                );
                break;
              case 'DISPLAY_NAME_ALREADY_IN_USE':
                this.toast.error(
                  this.translate.instant('auth.loginForm.errorMessages.displayNameAlreadyInUse', {
                    displayName: this.signupForm.value.displayName,
                  }),
                );
                break;
              case 'ALREADY_SIGNED_UP':
                this.toast.error(
                  this.translate.instant('auth.loginForm.errorMessages.alreadySignedUp'),
                );
                break;
              default:
                this.toast.error(this.translate.instant('shared.errorMessages.unexpected'));
            }
          },
        });
    }
  }
}
