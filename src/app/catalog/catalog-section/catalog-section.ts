import { Component, input } from '@angular/core';
import { MatDivider } from '@angular/material/list';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-catalog-section',
  imports: [TranslatePipe, MatDivider],
  templateUrl: './catalog-section.html',
  styleUrl: './catalog-section.css',
})
export class CatalogSection {
  title = input.required<string>();
}
