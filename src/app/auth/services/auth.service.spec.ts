import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { OAuthService } from 'angular-oauth2-oidc';

import { environment } from 'src/environments/environment';
import { APIPaths, APIToken } from 'src/app/_common/constant';
import { SessionService } from 'src/app/core/session/session.service';
import { provideAppTesting } from 'src/testing/app-testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let session: SessionService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(AuthService);
    session = TestBed.inject(SessionService);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('login posts the credentials to the configured API base URL (not a hardcoded host)', () => {
    service.login({ email: 'a@b.co', password: 'x' }).subscribe();
    const req = http.expectOne(`${environment.baseUrl}Account/Login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'a@b.co', password: 'x' });
    req.flush({ success: true });
  });

  it('login turns an HTTP failure into an error the caller can handle', () => {
    let failed = false;
    service.login({ email: 'a@b.co', password: 'x' }).subscribe({ error: () => (failed = true) });
    http.expectOne(`${environment.baseUrl}Account/Login`).flush({}, { status: 500, statusText: 'Server Error' });
    expect(failed).toBeTrue();
  });

  it('registerUser posts to the configured API base URL', () => {
    service.registerUser({ email: 'a@b.co' }).subscribe();
    http.expectOne(`${environment.baseUrl}Administrator/UserRegister`).flush({ success: true });
  });

  it('startSession stores the tokens and the user, then opens the home page', () => {
    spyOn(router, 'navigate');
    service.startSession({ token: 'T', refreshToken: 'R', roles: ['Admin'], email: 'a@b.co', id: '7', firstName: 'A', lastName: 'B' });

    expect(localStorage.getItem(APIToken.accessTokenKey)).toBe('T');
    expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('R');
    expect(session.read().userName).toBe('a@b.co');
    expect(session.read().roles).toEqual(['Admin']);
    expect(router.navigate).toHaveBeenCalledWith(['']);
  });

  it('logout removes the tokens and every signed-in key, then goes to the login page', () => {
    spyOn(router, 'navigate');
    spyOn(TestBed.inject(OAuthService), 'logOut');
    service.startSession({ token: 'T', refreshToken: 'R', roles: ['Admin'], email: 'a@b.co', id: '7', firstName: 'A', lastName: 'B', profilePicture: 'p' });

    service.logout();

    for (const key of [APIToken.accessTokenKey, APIToken.refreshTokenKey, 'id', 'email', 'roles', 'firstName', 'lastName', 'profilePicture', 'FullName']) {
      expect(localStorage.getItem(key)).withContext(key).toBeNull();
    }
    expect(session.hasSession()).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['authentication/login']);
  });

  it('logout keeps the trusted-device token so "remember this device" survives signing out', () => {
    spyOn(router, 'navigate');
    spyOn(TestBed.inject(OAuthService), 'logOut');
    localStorage.setItem(APIToken.trustedDeviceTokenKey, 'device');
    service.logout();
    expect(localStorage.getItem(APIToken.trustedDeviceTokenKey)).toBe('device');
  });

  it('refreshToken sends the stored refresh token', () => {
    localStorage.setItem(APIToken.refreshTokenKey, 'R1');
    let token: string | undefined;
    service.refreshToken().subscribe((res) => (token = res.data.token));
    const req = http.expectOne(APIPaths.refreshToken);
    expect(req.request.body).toEqual({ refreshToken: 'R1' });
    req.flush({ success: true, message: '', data: { token: 'T2' } });
    expect(token).toBe('T2');
  });

  it('saveTokens writes both tokens', () => {
    service.saveTokens('A', 'B');
    expect(localStorage.getItem(APIToken.accessTokenKey)).toBe('A');
    expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('B');
  });
});
