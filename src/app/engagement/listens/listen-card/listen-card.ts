import { Component, input } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { Listen } from '../../models/listen';
import { formatDuration } from '../../../shared/utils/duration.util';
import { parseIsoDate } from '../../../shared/utils/date.util';

@Component({
  selector: 'eufonica-listen-card',
  imports: [MatIcon, DatePipe],
  templateUrl: './listen-card.html',
  styleUrl: './listen-card.css',
})
export class ListenCard {
  listen = input.required<Listen>();

  constructor(private router: Router) {}

  protected readonly formatDuration = formatDuration;

  protected get playedAt(): Date {
    return parseIsoDate(this.listen().timestamp);
  }

  onCardClick(): void {
    this.router.navigate(['/songs', this.listen().songId]);
  }
}
