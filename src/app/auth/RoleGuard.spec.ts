import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { RoleGuard } from './RoleGuard';
import { AuthService } from './services/auth.service';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let currentUser: { id: string; userName: string; roles: string[] };
  const fakeRouter = {
    createUrlTree: (commands: string[]) => ({ redirectTo: commands.join('/') }) as unknown as UrlTree,
  };
  const routeWith = (allowedRoles?: string[]) =>
    ({ data: allowedRoles ? { allowedRoles } : {} }) as unknown as ActivatedRouteSnapshot;
  const redirect = (r: unknown) => (r as { redirectTo: string }).redirectTo;

  beforeEach(() => {
    currentUser = { id: '1', userName: 'doc@example.com', roles: ['Doctor'] };
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getCurrentUser: () => currentUser } },
        { provide: Router, useValue: fakeRouter },
      ],
    });
    guard = TestBed.inject(RoleGuard);
  });

  it('allows a user with an allowed role', () => {
    expect(guard.canActivate(routeWith(['Admin', 'Doctor']))).toBeTrue();
  });

  it('redirects a signed-in user without an allowed role to the error page', () => {
    expect(redirect(guard.canActivate(routeWith(['Admin'])))).toBe('/authentication/error');
  });

  it('redirects a visitor who is not signed in to the login page', () => {
    currentUser = { id: '', userName: '', roles: [] };
    expect(redirect(guard.canActivate(routeWith(['Doctor'])))).toBe('/authentication/login');
  });

  it('does not throw when the route has no allowedRoles', () => {
    expect(redirect(guard.canActivate(routeWith()))).toBe('/authentication/error');
  });
});
