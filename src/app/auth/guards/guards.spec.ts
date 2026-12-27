import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { SessionService } from '../../core/session/session.service';
import { authGuard } from './auth.guard';
import { roleGuard } from './role.guard';

describe('route guards', () => {
  const state = {} as RouterStateSnapshot;
  const routeWith = (allowedRoles?: string[]) =>
    ({ data: allowedRoles ? { allowedRoles } : {} }) as unknown as ActivatedRouteSnapshot;
  // createUrlTree is faked so a redirect can be recognised by the commands it was given.
  const fakeRouter = {
    createUrlTree: (commands: string[]) => ({ redirectTo: commands.join('/') }) as unknown as UrlTree,
  };
  const run = (guard: CanActivateFn, route: ActivatedRouteSnapshot) =>
    TestBed.runInInjectionContext(() => guard(route, state));
  const redirectOf = (result: unknown) => (result as { redirectTo: string }).redirectTo;
  let session: SessionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: fakeRouter }] });
    session = TestBed.inject(SessionService);
  });
  afterEach(() => localStorage.clear());

  describe('authGuard', () => {
    it('lets a signed-in user through', () => {
      session.save({ roles: ['Admin'], email: 'a@b.co', id: '1' });
      expect(run(authGuard, routeWith())).toBeTrue();
    });

    it('sends a visitor to the login page instead of activating the route', () => {
      expect(redirectOf(run(authGuard, routeWith()))).toBe('/authentication/login');
    });

    it('treats a half-written session (id but no email) as signed out', () => {
      localStorage.setItem('id', '1');
      expect(redirectOf(run(authGuard, routeWith()))).toBe('/authentication/login');
    });
  });

  describe('roleGuard', () => {
    it('allows a user whose role is allowed on the route', () => {
      session.save({ roles: ['Doctor'], email: 'a@b.co', id: '1' });
      expect(run(roleGuard, routeWith(['Admin', 'Doctor']))).toBeTrue();
    });

    it('sends a signed-in user without an allowed role to the error page', () => {
      session.save({ roles: ['Doctor'], email: 'a@b.co', id: '1' });
      expect(redirectOf(run(roleGuard, routeWith(['Admin'])))).toBe('/authentication/error');
    });

    it('sends a visitor to login (not the error page)', () => {
      expect(redirectOf(run(roleGuard, routeWith(['Admin'])))).toBe('/authentication/login');
    });

    it('allows nobody on a route that lists no allowedRoles', () => {
      session.save({ roles: ['SuperAdmin'], email: 'a@b.co', id: '1' });
      expect(redirectOf(run(roleGuard, routeWith()))).toBe('/authentication/error');
    });

    it('reads the roles fresh each time, so a sign-out elsewhere locks the route', () => {
      session.save({ roles: ['Admin'], email: 'a@b.co', id: '1' });
      expect(run(roleGuard, routeWith(['Admin']))).toBeTrue();
      localStorage.clear();
      expect(redirectOf(run(roleGuard, routeWith(['Admin'])))).toBe('/authentication/login');
    });
  });
});
