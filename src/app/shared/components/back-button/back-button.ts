import { Component } from '@angular/core';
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
  constructor(private navigationHistory: NavigationHistoryService) {}

  onClick(): void {
    this.navigationHistory.goBack();
  }
}
