import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { OAuthService } from 'angular-oauth2-oidc';

import { environment } from 'src/environments/environment';
import { provideAppTesting } from 'src/testing/app-testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getCurrentUser returns empty values when nobody is signed in', () => {
    expect(service.getCurrentUser()).toEqual({ userName: '', roles: [], id: '' });
  });

  it('getCurrentUser reads the signed-in user from localStorage', () => {
    AuthService.SaveUserInfo({ roles: ['Admin', 'Doctor'], email: 'a@b.co', id: '7', firstName: 'A', lastName: 'B' });
    expect(service.getCurrentUser()).toEqual({ userName: 'a@b.co', roles: ['Admin', 'Doctor'], id: '7' });
  });

  it('login posts to the configured API base URL (not a hardcoded host)', () => {
    service.login({ email: 'a@b.co', password: 'x' }).subscribe();
    const req = http.expectOne(`${environment.baseUrl}Account/Login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'a@b.co', password: 'x' });
    req.flush({ success: true });
  });

  it('registerUser posts to the configured API base URL', () => {
    service.registerUser({ email: 'a@b.co' }).subscribe();
    http.expectOne(`${environment.baseUrl}Administrator/UserRegister`).flush({ success: true });
  });

  it('logout clears every signed-in key (including id and FullName) and goes to the login page', () => {
    AuthService.SaveUserInfo({ roles: ['Admin'], email: 'a@b.co', id: '7', firstName: 'A', lastName: 'B', profilePicture: 'p' });
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    spyOn(TestBed.inject(OAuthService), 'logOut');

    service.logout();

    for (const key of ['id', 'email', 'roles', 'firstName', 'lastName', 'profilePicture', 'FullName']) {
      expect(localStorage.getItem(key)).withContext(key).toBeNull();
    }
    expect(service.getCurrentUser()).toEqual({ userName: '', roles: [], id: '' });
    expect(router.navigate).toHaveBeenCalledWith(['authentication/login']);
  });
});
