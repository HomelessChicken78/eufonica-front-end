import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BackButton } from '../shared/components/back-button/back-button';

@Component({
  selector: 'eufonica-not-found',
  imports: [TranslatePipe, BackButton],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css',
})
export class NotFound {}
