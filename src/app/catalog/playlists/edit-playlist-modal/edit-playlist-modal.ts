import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PlaylistVisibility } from '../models/playlist-visibility';

export interface EditPlaylistData {
  currentName: string;
  currentVisibility: PlaylistVisibility;
  mode?: 'edit' | 'create';
}

export interface EditPlaylistResult {
  name: string;
  visibility: PlaylistVisibility;
}

const NAME_PATTERN = /^$|^(?!.*[\\{}^`[\]<>|])\S(?:.*\S)?$/;

@Component({
  selector: 'eufonica-edit-playlist-modal',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatRadioModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './edit-playlist-modal.html',
  styleUrl: './edit-playlist-modal.css',
})
export class EditPlaylistModal {
  protected readonly data = inject<EditPlaylistData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<EditPlaylistModal>);

  protected readonly isCreateMode = this.data.mode === 'create';

  protected readonly visibilities: PlaylistVisibility[] = ['PUBLIC', 'UNLISTED', 'PRIVATE'];

  protected readonly nameControl = new FormControl(this.data.currentName, {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50),
      Validators.pattern(NAME_PATTERN),
    ],
  });

  protected readonly visibilityControl = new FormControl<PlaylistVisibility>(
    this.data.currentVisibility,
    { nonNullable: true },
  );

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.nameControl.invalid) return;

    this.dialogRef.close({
      name: this.nameControl.value.trim(),
      visibility: this.visibilityControl.value,
    } satisfies EditPlaylistResult);
  }
}
