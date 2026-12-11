import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { NavigationHistoryService } from '../../../core/router-events/navigation-history-service';

@Component({
  selector: 'eufonica-back-button',
  imports: [MatIcon, TranslatePipe],
  templateUrl: './back-button.html',
  styleUrl: './back-button.css',
})
export class BackButton {
  constructor(
    private router: Router,
    private navigationHistory: NavigationHistoryService,
  ) {}

  onClick(): void {
    this.router.navigateByUrl(this.navigationHistory.previousUrl$() ?? '/');
  }
}
