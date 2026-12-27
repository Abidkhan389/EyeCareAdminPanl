import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SessionService } from '../../core/session/session.service';

/** Lets a signed-in user through; anyone else is sent to the login page and the route does not activate. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(SessionService).hasSession() ? true : router.createUrlTree(['/authentication/login']);
};
