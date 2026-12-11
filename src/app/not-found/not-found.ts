import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { HomeButton } from '../shared/components/home-button/home-button';

@Component({
  selector: 'eufonica-not-found',
  imports: [TranslatePipe, HomeButton],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css',
})
export class NotFound {}
