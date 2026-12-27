import { ComponentType } from '@angular/cdk/portal';
import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';

import { ConfirmDeleteModalComponent } from '../components/confirm-delete-modal/confirm-delete-modal.component';
import { ConfirmDeleteResponseType } from '../models/confirmDeleteResponseType';

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private readonly dialog = inject(MatDialog);

  close(): void {
    this.dialog.closeAll();
  }

  /** Opens `component` in a dialog (90% x 95% unless sizes are given) and hands it `data`. */
  open<T, D = unknown>(
    component: ComponentType<T>,
    data?: D,
    winWidth?: string,
    winHeight?: string,
    backdropClose?: boolean,
  ): MatDialogRef<T> {
    return this.dialog.open(component, {
      width: winWidth ?? '90%',
      height: winHeight ?? '95%',
      data,
      disableClose: backdropClose,
      closeOnNavigation: backdropClose,
    });
  }

  confirmAction(
    message: string | null = null,
    confirmLabel: string | null = null,
    cancelLabel: string | null = null,
  ): Observable<ConfirmDeleteResponseType> {
    return this.confirmDelete(message ?? 'Are you sure?', confirmLabel ?? 'Ok', cancelLabel ?? 'Cancel');
  }

  confirmDelete(
    message: string | null = null,
    confirmLabel: string | null = null,
    cancelLabel: string | null = null,
  ): Observable<ConfirmDeleteResponseType> {
    const dialogRef = this.dialog.open(ConfirmDeleteModalComponent, {
      width: '400px',
      data: {
        message,
        confirmLabel,
        cancelLabel,
      },
    });

    return dialogRef.afterClosed();
  }
}
