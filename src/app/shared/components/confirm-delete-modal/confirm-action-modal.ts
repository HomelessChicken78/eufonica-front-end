 import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
 import { TranslatePipe } from '@ngx-translate/core';

export interface ConfirmActionData {
  title: string;
  message: string;
  confirmLabel?: string;
  confirmButtonColor?: string;
}

@Component({
  selector: 'eufonica-confirm-action-modal',
  imports: [MatDialogModule, MatButtonModule, TranslatePipe],
  templateUrl: './confirm-action-modal.html',
  styleUrl: './confirm-action-modal.css',
})
export class ConfirmActionModal {
  protected readonly data = inject<ConfirmActionData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConfirmActionModal>);

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
