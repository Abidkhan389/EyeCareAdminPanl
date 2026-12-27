import { MonoTypeOperatorFunction, tap } from 'rxjs';

import { showErrorMessage, showSuccessMessage } from '../../_common/messages';
import { ApiResponse } from './api-response';

/** Shows the server's message in an error popup when the call answered `success: false`. */
export function notifyFailure<T>(): MonoTypeOperatorFunction<ApiResponse<T>> {
  return tap((response) => {
    if (!response.success) {
      showErrorMessage(response.message);
    }
  });
}

/** Shows the server's message in a success or an error popup, depending on `success`. */
export function notifyOutcome<T>(): MonoTypeOperatorFunction<ApiResponse<T>> {
  return tap((response) => {
    if (response.success) {
      showSuccessMessage(response.message);
    } else {
      showErrorMessage(response.message);
    }
  });
}
