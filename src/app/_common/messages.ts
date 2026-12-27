import Swal from 'sweetalert2/dist/sweetalert2.js';

import { MessageTypes } from './constant';

type Text = string | null | undefined;

export const showErrorMessage = (message: Text, title?: Text) => {
  return Swal.fire({
    title: title != null ? title : MessageTypes.error,
    text: message ?? undefined,
    icon: 'error',
  });
};
export const showSuccessMessage = (message: Text, title?: Text) => {
  return Swal.fire({
    title: title != null ? title : MessageTypes.success,
    text: message ?? undefined,
    icon: 'success',
  });
};
export const showMessage = (message: Text, title?: Text) => {
  return Swal.fire({
    title: title != null ? title : '',
    text: message ?? undefined,
  });
};
export const showInfoMessage = (message: Text, title?: Text) => {
  return Swal.fire({
    title: title != null ? title : MessageTypes.info,
    text: message ?? undefined,
    icon: 'info',
  });
};

export const showWarningMessage = (
  message: Text,
  showCancelButton: boolean,
  confirmButtonText: string,
  cancelButtonText: string,
  title?: Text,
) => {
  return Swal.fire({
    title: title != null ? title : MessageTypes.warning,
    text: message ?? undefined,
    icon: 'warning',
    showCancelButton: showCancelButton,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText,
  });
};

export const showConfirmationMessage = (confirmMessage?: string, confirmButtonText?: string, title?: string) => {
  return Swal.fire({
    title: confirmMessage ?? 'Are you sure you want to delete the record?',
    text: title ?? 'You will not be able to recover this file!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: confirmButtonText ?? 'Delete',
    cancelButtonText: 'No, keep it',
    cancelButtonColor: '#3085d6',
    confirmButtonColor: '#d33',
    allowOutsideClick: false,
  });
};

export const showInfoMessageWithConfirmation = (
  title?: Text,
  html?: string,
  cancelButton?: boolean,
  confirmButtonText?: string,
) => {
  return Swal.fire({
    title: title != null ? title : '',
    html: html,
    icon: 'info',
    showCancelButton: cancelButton,
    confirmButtonText: confirmButtonText ? confirmButtonText : 'OK',
    allowOutsideClick: false,
  });
};

export const showDeletedSuccessfully = (message?: Text, title?: Text) => {
  return Swal.fire({
    title: title != null ? title : 'Deleted!',
    text: message != null ? message : 'Your record has been deleted.',
    icon: 'success',
  });
};
export const showQustionMessage = (
  message: Text,
  showCancelButton: boolean,
  confirmButtonText: string,
  cancelButtonText: string,
  title?: Text,
) => {
  return Swal.fire({
    title: title != null ? title : MessageTypes.question,
    text: message ?? undefined,
    icon: 'question',
    showCancelButton: showCancelButton,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText,
  });
};
