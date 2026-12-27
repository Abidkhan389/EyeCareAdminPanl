import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from 'src/app/auth/services/auth.service';
import { APIToken } from 'src/app/_common/constant';
import { AlertService } from './alert.service';
import { apiErrorMessage, appHttpInterceptor } from './http-interceptor.service';

describe('appHttpInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let alertService: jasmine.SpyObj<AlertService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.removeItem(APIToken.accessTokenKey);
    alertService = jasmine.createSpyObj('AlertService', ['alert']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([appHttpInterceptor])),
        provideHttpClientTesting(),
        { provide: AlertService, useValue: alertService },
        { provide: Router, useValue: router },
        { provide: AuthService, useValue: jasmine.createSpyObj('AuthService', ['refreshToken', 'logout']) },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.removeItem(APIToken.accessTokenKey);
  });

  it('adds the bearer token to outgoing requests', () => {
    localStorage.setItem(APIToken.accessTokenKey, 'abc123');
    http.get('/api/test').subscribe();
    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc123');
    req.flush({});
  });

  it('does not add an Authorization header when there is no token', () => {
    http.get('/api/test').subscribe();
    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  describe('401 token refresh', () => {
    let auth: jasmine.SpyObj<AuthService>;
    beforeEach(() => {
      auth = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
      localStorage.setItem(APIToken.accessTokenKey, 'old');
      localStorage.setItem(APIToken.refreshTokenKey, 'r-old');
    });
    afterEach(() => {
      localStorage.removeItem(APIToken.refreshTokenKey);
      localStorage.removeItem('profilePicture');
    });

    it('refreshes the tokens, stores them and retries the request with the new token', () => {
      auth.refreshToken.and.returnValue(of({ success: true, message: '', data: { token: 'new', refreshToken: 'r-new', profilePicture: 'me.png' } }));
      let body: unknown;
      http.get('/api/test').subscribe((b) => (body = b));
      httpMock.expectOne('/api/test').flush({}, { status: 401, statusText: 'Unauthorized' });

      const retry = httpMock.expectOne('/api/test');
      expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
      retry.flush({ ok: true });
      expect(body).toEqual({ ok: true });
      expect(localStorage.getItem(APIToken.accessTokenKey)).toBe('new');
      expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('r-new');
      expect(localStorage.getItem('profilePicture')).toBe('me.png');
    });

    it('keeps the stored refresh token when the refresh answer does not carry one', () => {
      auth.refreshToken.and.returnValue(of({ success: true, message: '', data: { token: 'new' } }));
      http.get('/api/test').subscribe();
      httpMock.expectOne('/api/test').flush({}, { status: 401, statusText: 'Unauthorized' });
      httpMock.expectOne('/api/test').flush({});
      expect(localStorage.getItem(APIToken.refreshTokenKey)).toBe('r-old');
    });

    it('signs the user out when the refresh itself fails', () => {
      auth.refreshToken.and.returnValue(throwError(() => new Error('refresh failed')));
      let failed = false;
      http.get('/api/test').subscribe({ error: () => (failed = true) });
      httpMock.expectOne('/api/test').flush({}, { status: 401, statusText: 'Unauthorized' });
      expect(auth.logout).toHaveBeenCalled();
      expect(alertService.alert).toHaveBeenCalledWith('Your session expired, please login again!', jasmine.anything());
      expect(failed).toBeTrue();
    });
  });

  it('alerts and redirects on 403', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    httpMock.expectOne('/api/test').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(alertService.alert).toHaveBeenCalledWith('You are not authorized.', jasmine.anything());
    expect(router.navigate).toHaveBeenCalledWith(['/authentication/error']);
  });

  it('shows the error details for other failures (e.g. 400 validation errors)', () => {
    http.get('/api/test').subscribe({ error: () => {} });
    httpMock.expectOne('/api/test').flush({}, { status: 400, statusText: 'Bad Request' });
    expect(alertService.alert).toHaveBeenCalledWith(jasmine.stringMatching(/^Error Details: /), jasmine.anything());
  });

  describe('backend validation messages (400)', () => {
    const fail = (body: object) => {
      http.post('/api/test', {}).subscribe({ error: () => undefined });
      httpMock.expectOne('/api/test').flush(body, { status: 400, statusText: 'Bad Request' });
    };

    it('shows the validation pipeline messages instead of the generic HTTP text', () => {
      fail({
        title: 'Validation Error',
        detail: 'One or more validation errors occurred.',
        errors: [
          { propertyName: 'Email', errorMessage: 'Email must be at least 10 characters.' },
          { propertyName: 'Password', errorMessage: 'Password is required.' },
        ],
      });
      expect(alertService.alert).toHaveBeenCalledWith(
        'Email must be at least 10 characters. Password is required.',
        jasmine.anything()
      );
    });

    it('understands model-binding errors ({ field: [messages] })', () => {
      fail({ errors: { Id: ['The Id field is required.'] } });
      expect(alertService.alert).toHaveBeenCalledWith('The Id field is required.', jasmine.anything());
    });

    it('falls back to detail, then to the generic text', () => {
      fail({ detail: 'Only detail here.' });
      expect(alertService.alert).toHaveBeenCalledWith('Only detail here.', jasmine.anything());
    });

    it('does not leak 5xx bodies: other statuses keep the generic text', () => {
      const err = new HttpErrorResponse({ status: 500, statusText: 'Server Error', error: { detail: 'secret stack' }, url: '/x' });
      expect(apiErrorMessage(err)).toContain('Error Details: ');
      expect(apiErrorMessage(err)).not.toContain('secret');
    });
  });
});
