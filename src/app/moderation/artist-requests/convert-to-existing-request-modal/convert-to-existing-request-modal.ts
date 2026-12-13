import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';

export interface ConvertToExistingRequestModalData {
  artistName: string;
}

@Component({
  selector: 'eufonica-convert-to-existing-request-modal',
  imports: [MatButton, TranslatePipe],
  templateUrl: './convert-to-existing-request-modal.html',
  styleUrl: './convert-to-existing-request-modal.css',
})
export class ConvertToExistingRequestModal {
  private readonly dialogRef = inject(MatDialogRef<ConvertToExistingRequestModal, boolean>);
  protected readonly data = inject<ConvertToExistingRequestModalData>(MAT_DIALOG_DATA);

  onYesClick(): void {
    this.dialogRef.close(true);
  }

  onNoClick(): void {
    this.dialogRef.close(false);
  }
}
