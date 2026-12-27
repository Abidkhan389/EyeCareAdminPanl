import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SessionService } from '../../core/session/session.service';

/**
 * Checks the route's `data.allowedRoles` against the signed-in user's roles: no session goes to
 * login, a missing role goes to the error page. A route without `allowedRoles` allows nobody.
 */
export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const session = inject(SessionService);
  if (!session.hasSession()) {
    return router.createUrlTree(['/authentication/login']);
  }
  const allowed = (route.data['allowedRoles'] as string[] | undefined) ?? [];
  return session.hasAnyRole(allowed) ? true : router.createUrlTree(['/authentication/error']);
};
