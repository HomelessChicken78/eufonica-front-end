import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-home-button',
  imports: [MatIcon, TranslatePipe],
  templateUrl: './home-button.html',
  styleUrl: './home-button.css',
})
export class HomeButton {
  constructor(private router: Router) {}

  onClick(): void {
    this.router.navigateByUrl('/');
  }
}
