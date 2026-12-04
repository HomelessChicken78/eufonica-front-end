import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormField, MatInput, MatLabel, MatError } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-signup',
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

  onSubmit() {
    if (this.signupForm.valid) {
      console.log('Funzia');
    }
  }
}
