import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { AuthGuard } from './auth.guard';
import { AuthService } from './services/auth.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let currentUser: { id: string; userName: string; roles: string[] };

  // createUrlTree is faked so a redirect can be recognised by the commands it was given.
  const fakeRouter = {
    createUrlTree: (commands: string[]) => ({ redirectTo: commands.join('/') }) as unknown as UrlTree,
  };
  const routeWith = (allowedRoles?: string[]) =>
    ({ data: allowedRoles ? { allowedRoles } : {} }) as unknown as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    currentUser = { id: '1', userName: 'admin@example.com', roles: ['Admin'] };
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getCurrentUser: () => currentUser } },
        { provide: Router, useValue: fakeRouter },
      ],
    });
    guard = TestBed.inject(AuthGuard);
  });

  it('allows a signed-in user whose role is allowed on the route', () => {
    expect(guard.canActivate(routeWith(['Admin', 'Doctor']), state)).toBeTrue();
  });

  it('redirects a signed-in user without an allowed role to the error page', () => {
    const result = guard.canActivate(routeWith(['Doctor']), state) as unknown as { redirectTo: string };
    expect(result.redirectTo).toBe('/authentication/error');
  });

  it('redirects a visitor who is not signed in to the login page instead of activating the route', () => {
    currentUser = { id: '', userName: '', roles: [] };
    const result = guard.canActivate(routeWith(['Admin']), state);
    expect(result).not.toBeTrue();
    expect((result as unknown as { redirectTo: string }).redirectTo).toBe('/authentication/login');
  });

  it('treats a user without id or user name as not signed in even if the role matches', () => {
    currentUser = { id: '1', userName: '', roles: ['Admin'] };
    const result = guard.canActivate(routeWith(['Admin']), state);
    expect((result as unknown as { redirectTo: string }).redirectTo).toBe('/authentication/login');
  });

  it('does not throw when the route declares no allowedRoles (signed-in user is sent to the error page)', () => {
    const result = guard.canActivate(routeWith(), state) as unknown as { redirectTo: string };
    expect(result.redirectTo).toBe('/authentication/error');
  });
});
