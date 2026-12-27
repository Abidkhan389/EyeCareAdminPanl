import { Injectable } from '@angular/core';
import Swal, { SweetAlertResult } from 'sweetalert2';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationService {
  confirmDelete(
    message = 'Are you sure want to Delete?',
    confirmText = 'Yes, Delete!',
    cancelText = "No, Don't Delete",
  ): Promise<SweetAlertResult> {
    return Swal.fire({
      title: message,
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
    });
  }

  /**
   * A neutral yes/no question (question icon, no "cannot be reverted" warning), e.g. before
   * switching a record active/inactive. Resolves with `isConfirmed`.
   */
  confirm(title: string, text = '', confirmText = 'Yes', cancelText = 'Cancel'): Promise<SweetAlertResult> {
    return Swal.fire({
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
    });
  }
}
