import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TranslateDirective, TranslatePipe } from '@ngx-translate/core';

import { ConfirmDeleteResponseType } from '../../models/confirmDeleteResponseType';

/** The texts the confirmation dialog shows; `null` falls back to the defaults. */
export interface ConfirmDeleteData {
  message: string | null;
  confirmLabel: string | null;
  cancelLabel: string | null;
}

@Component({
  selector: 'app-confirm-delete-modal',
  template: `
    <h2 mat-dialog-title>{{ 'Confirm Action' | translate }}</h2>
    <mat-dialog-content>
      <p>
        {{
          data.message ?? 'You are about to delete this item. Are you sure?'
            | translate
        }}
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button
        mat-flat-button
        color="primary"
        class="button-search"
        (click)="onCancel()"
      >
        {{ data.cancelLabel ?? 'Cancel' | translate }}
      </button>
      <button
        mat-raised-button
        color="warn"
        class="btn btn-danger btn-small"
        (click)="onConfirm()"
      >
        {{ data.confirmLabel ?? 'Yes Delete Item' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  imports: [MatButtonModule, MatDialogModule, TranslatePipe, TranslateDirective],
})
export class ConfirmDeleteModalComponent {
  readonly dialogRef = inject<MatDialogRef<ConfirmDeleteModalComponent>>(MatDialogRef);
  readonly data = inject<ConfirmDeleteData>(MAT_DIALOG_DATA);

  onConfirm(): void {
    this.dialogRef.close(ConfirmDeleteResponseType.CONFIRMED);
  }

  onCancel(): void {
    this.dialogRef.close(ConfirmDeleteResponseType.CANCELED);
  }
}
