  import { Component } from '@angular/core';
  import { MatFormField, MatSuffix, MatPrefix } from '@angular/material/form-field';
  import { MatInput } from '@angular/material/input';
  import { MatIcon } from '@angular/material/icon';
  import { MatButtonModule } from '@angular/material/button';
  import { FormsModule } from '@angular/forms';
  import { translate, TranslatePipe } from '@ngx-translate/core';

  @Component({
    selector: 'app-catalog-home',
    imports: [
      MatFormField,
      MatInput,
      MatIcon,
      MatSuffix,
      MatButtonModule,
      FormsModule,
      TranslatePipe,
    ],
    templateUrl: './catalog-home.html',
    styleUrl: './catalog-home.css',
  })
  export class CatalogHome {
    searchValue = '';
    protected readonly translate = translate;
  }
