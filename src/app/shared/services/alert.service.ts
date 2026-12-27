import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, throwError } from 'rxjs';

import { ALERT_TYPE } from '../models/alert';

/** The error `AlertService.catchError` re-throws. */
export interface AlertError {
  code: number;
  message: string;
  timestamp: string;
  originalError: HttpErrorResponse;
}

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  readonly notification = inject(MatSnackBar);

  alert(message: string, alertType: ALERT_TYPE, action?: string): void {
    let style = 'alert-primary';

    if (alertType === ALERT_TYPE.SUCCESS) {
      style = 'alert-success';
    } else if (alertType === ALERT_TYPE.ERROR) {
      style = 'alert-danger';
    } else if (alertType === ALERT_TYPE.WARNING) {
      style = 'alert-warning';
    }

    this.notification.open(message, action ?? 'Close', {
      duration: 3000,
      panelClass: ['alert', style],
      verticalPosition: 'top',
    });
  }

  catchError(error: HttpErrorResponse, msg?: string): Observable<never> {
    const details =
      error.error instanceof ErrorEvent
        ? { code: 100, message: error.error.message }
        : { code: error.status, message: error.message };

    return throwError(
      (): AlertError => ({
        code: details.code,
        message: msg ?? details.message,
        timestamp: new Date().toISOString(),
        originalError: error,
      }),
    );
  }
}
