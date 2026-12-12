import { Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'eufonica-add-card',
  imports: [MatIcon],
  templateUrl: './add-card.html',
  styleUrl: './add-card.css',
})
export class AddCard {
  text = input.required<string>();

  cardClicked = output<void>();

  onClick(): void {
    this.cardClicked.emit();
  }
}
