import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { DatePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { Auth } from '../auth';
import { parseIsoDate } from '../../shared/utils/date.util';
import { HomeButton } from '../../shared/components/home-button/home-button';

@Component({
  selector: 'eufonica-account',
  imports: [MatIcon, MatCardModule, DatePipe, TranslatePipe, HomeButton],
  templateUrl: './account.html',
  styleUrl: './account.css',
})
export class Account {
  constructor(protected auth: Auth) {}

  protected readonly parseIsoDate = parseIsoDate;
}
