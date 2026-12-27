import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  CanActivate,
  UrlTree,
} from '@angular/router';
import { AuthService } from './services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    const currentUser = this.authService.getCurrentUser();

    // Not signed in: send the visitor to the login page and do NOT activate the route.
    const isSignedIn = !!(currentUser && currentUser.id && currentUser.userName);
    if (!isSignedIn) {
      return this.router.createUrlTree(['/authentication/login']);
    }

    // Signed in: allow only if the user has at least one of the roles the route allows.
    const allowedRoles: string[] = route.data['allowedRoles'] || [];
    const userRoles: string[] = currentUser.roles || [];
    const hasAccess = allowedRoles.some((role) => userRoles.includes(role));

    return hasAccess ? true : this.router.createUrlTree(['/authentication/error']);
  }
}
