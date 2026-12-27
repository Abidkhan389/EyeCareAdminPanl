import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  filter,
  switchMap,
  take,
  throwError
} from 'rxjs';

import { AlertService } from './alert.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ALERT_TYPE } from 'src/app/shared/models/alert';
import { SessionService } from 'src/app/core/session/session.service';
import { TokenStore } from 'src/app/core/session/token-store.service';

/**
 * Readable text for a failed API call. A 400 from the backend carries its own validation
 * messages (ProblemDetails `errors`: either [{ propertyName, errorMessage }] from the
 * validation pipeline, or { field: [messages] } from model binding, plus `detail`); show
 * those rather than the generic "Http failure response ..." text.
 */
export function apiErrorMessage(error: HttpErrorResponse): string {
  const body = error.error;
  if (error.status === 400 && body && typeof body === 'object') {
    const errors = body.errors;
    const messages: string[] = [];
    if (Array.isArray(errors)) {
      for (const e of errors) {
        const m = e?.errorMessage ?? e?.ErrorMessage;
        if (typeof m === 'string' && m) messages.push(m);
      }
    } else if (errors && typeof errors === 'object') {
      for (const list of Object.values(errors)) {
        for (const m of Array.isArray(list) ? list : [list]) {
          if (typeof m === 'string' && m) messages.push(m);
        }
      }
    }
    if (messages.length) return [...new Set(messages)].join(' ');
    if (typeof body.detail === 'string' && body.detail) return body.detail;
  }
  return 'Error Details: ' + error.message;
}

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<string | null>(null);

export const appHttpInterceptor: HttpInterceptorFn = (req, next) => {
  const alertService = inject(AlertService);
  const router = inject(Router);
  const auth = inject(AuthService);

  const tokens = inject(TokenStore);
  const session = inject(SessionService);
  const token = tokens.accessToken();

  // ✅ Attach access token
  if (token && !req.url.includes('/refreshToken')) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      // 🔑 401 → Refresh token logic
      if (error.status === 401) {

        // 🔹 FIRST request → call refresh API
        if (!isRefreshing) {
          isRefreshing = true;
          refreshSubject.next(null);

          return auth.refreshToken().pipe(
            switchMap((res) => {
              isRefreshing = false;

              // ✅ save BOTH tokens
              tokens.save(res.data);
              if (res.data.profilePicture !== undefined) {
                session.updateProfilePicture(res.data.profilePicture);
              }

              // 🔔 notify waiting requests
              refreshSubject.next(res.data.token);

              // 🔁 retry original request
              return next(
                req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${res.data.token}`,
                  },
                })
              );
            }),
            catchError(err => {
              isRefreshing = false;

              alertService.alert(
                'Your session expired, please login again!',
                ALERT_TYPE.ERROR
              );

              auth.logout();

              return throwError(() => err);
            })
          );
        }

        // 🔹 OTHER requests → wait for refreshed token
        return refreshSubject.pipe(
          filter(token => token !== null),
          take(1),
          switchMap(token =>
            next(
              req.clone({
                setHeaders: {
                  Authorization: `Bearer ${token!}`,
                },
              })
            )
          )
        );
      }

      // ❌ 403 Forbidden
      if (error.status === 403) {
        alertService.alert('You are not authorized.', ALERT_TYPE.ERROR);
        router.navigate(['/authentication/error']);
      }

      // ❌ Other errors (401 is the refresh flow, 403 already alerted above)
      if (error.status !== 401 && error.status !== 403) {
        alertService.alert(apiErrorMessage(error), ALERT_TYPE.ERROR);
      }

      return throwError(() => error);
    })
  );
};
