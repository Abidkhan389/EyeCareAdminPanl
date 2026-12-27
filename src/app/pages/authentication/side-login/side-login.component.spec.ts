import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { APIToken } from '../../../_common/constant';
import { LoginData } from '../../../auth/models/auth.models';
import { AuthService } from '../../../auth/services/auth.service';
import { environment } from '../../../../environments/environment';
import { provideAppTesting } from '../../../../testing/app-testing';
import { ALERT_TYPE } from '../../../shared/models/alert';
import { AlertService } from '../../../shared/services/alert.service';
import { LoadingService } from '../../../shared/services/loading.service';
import { AppSideLoginComponent } from './side-login.component';

describe('AppSideLoginComponent', () => {
  let fixture: ComponentFixture<AppSideLoginComponent>;
  let http: HttpTestingController;
  let auth: AuthService;
  let alert: jasmine.Spy;
  let startSession: jasmine.Spy;
  const url = `${environment.baseUrl}Account/Login`;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [AppSideLoginComponent], providers: [...provideAppTesting()] });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    alert = spyOn(TestBed.inject(AlertService), 'alert');
    startSession = spyOn(auth, 'startSession');
    fixture = TestBed.createComponent(AppSideLoginComponent);
    fixture.detectChanges();
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const input = (name: string) => root().querySelector(`input[formControlName="${name}"]`) as HTMLInputElement;
  const buttonWithText = (text: string) =>
    Array.from(root().querySelectorAll('button, a')).find((b) => b.textContent?.includes(text)) as HTMLElement;

  function type(name: string, value: string): void {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
  function signIn(): void {
    type('email', 'ada@clinic.test');
    type('password', 'secret');
    root().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }
  function submitCode(code: string): void {
    type('code', code);
    root().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }
  const answer = (data: LoginData | null, success = true, message = '') => {
    http.expectOne(url).flush({ success, message, data });
    fixture.detectChanges();
  };

  it('starts on the credentials step with the sign-in button disabled', () => {
    expect(root().textContent).toContain('Sign In');
    expect((root().querySelector('form button[mat-flat-button]') as HTMLButtonElement).disabled).toBeTrue();
  });

  it('does not send a request while the form is invalid (user name needs 6 characters)', () => {
    type('email', 'abc');
    type('password', 'secret');
    root().querySelector('form')!.dispatchEvent(new Event('submit'));
    http.expectNone(url);
    expect(() => http.verify()).not.toThrow();
  });

  it('sends the credentials, the remember-device choice and the stored trusted-device token', () => {
    localStorage.setItem(APIToken.trustedDeviceTokenKey, 'trusted-1');
    signIn();

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'ada@clinic.test',
      password: 'secret',
      twoFactorCode: null,
      twoFactorRecoveryCode: null,
      rememberDevice: false,
      trustedDeviceToken: 'trusted-1',
    });
    req.flush({ success: true, message: '', data: { token: 't', roles: ['Admin'] } });
  });

  it('starts the session with the login data when no second step is needed', () => {
    signIn();
    const data: LoginData = { token: 't', refreshToken: 'r', roles: ['Admin'], id: '1', email: 'ada@clinic.test' };
    answer(data);

    expect(startSession).toHaveBeenCalledWith(data);
  });

  it('remembers the trusted-device token the server hands out', () => {
    signIn();
    answer({ token: 't', roles: ['Admin'], trustedDeviceToken: 'trusted-2' });

    expect(localStorage.getItem(APIToken.trustedDeviceTokenKey)).toBe('trusted-2');
  });

  it('shows the spinner only while the request is running', () => {
    const loading = TestBed.inject(LoadingService);
    signIn();
    expect(loading.loading()).toBeTrue();
    answer({ token: 't', roles: [] });
    expect(loading.loading()).toBeFalse();
  });

  it('alerts the server message when the login is refused', () => {
    signIn();
    answer(null, false, 'Wrong password');

    expect(alert).toHaveBeenCalledWith('Wrong password', ALERT_TYPE.ERROR);
    expect(startSession).not.toHaveBeenCalled();
  });

  it('alerts a generic message when the answer has no data', () => {
    signIn();
    answer(null);
    expect(alert).toHaveBeenCalledWith('Login failed. Username or password maybe incorrect!', ALERT_TYPE.ERROR);
  });

  it('alerts a generic message when the request fails', () => {
    signIn();
    http.expectOne(url).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(alert).toHaveBeenCalledWith('Login failed. Username or password maybe incorrect!', ALERT_TYPE.ERROR);
  });

  describe('two-factor authentication', () => {
    it('asks for the code of an already configured authenticator', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });

      expect(root().textContent).toContain('Two-Factor Authentication');
      expect(root().textContent).toContain('Enter the 6-digit code from your authenticator app.');
    });

    it('sends the code together with the credentials and finishes the login', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });
      submitCode('123456');

      const req = http.expectOne(url);
      expect(req.request.body).toEqual(
        jasmine.objectContaining({ email: 'ada@clinic.test', twoFactorCode: '123456', twoFactorRecoveryCode: null }),
      );
      const data: LoginData = { token: 't', roles: ['Doctor'] };
      req.flush({ success: true, message: '', data });

      expect(startSession).toHaveBeenCalledWith(data);
    });

    it('does not send a code that is not six digits', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });
      submitCode('12');
      http.expectNone(url);
      expect(() => http.verify()).not.toThrow();
    });

    it('can switch to a recovery code, which is sent as twoFactorRecoveryCode', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });
      buttonWithText('Use a recovery code instead').click();
      fixture.detectChanges();
      expect(root().textContent).toContain('Enter one of your recovery codes.');

      submitCode('abcde-12345');
      const req = http.expectOne(url);
      expect(req.request.body).toEqual(jasmine.objectContaining({ twoFactorCode: null, twoFactorRecoveryCode: 'abcde-12345' }));
      req.flush({ success: true, message: '', data: { token: 't', roles: [] } });
    });

    it('shows the QR code and the manual key when the authenticator still has to be set up', async () => {
      signIn();
      answer({ requiresTwoFactor: true, setupRequired: true, secret: 'JBSWY3DPEHPK3PXP', otpAuthUri: 'otpauth://totp/Eye:ada?secret=JBSWY3DPEHPK3PXP', roles: [] });
      await fixture.whenStable();
      fixture.detectChanges();

      expect(root().textContent).toContain('Set up your Authenticator app');
      expect(root().textContent).toContain('JBSWY3DPEHPK3PXP');
      expect(root().querySelector('img[alt="Authenticator QR code"]')?.getAttribute('src')).toMatch(/^data:image\/png/);
    });

    it('shows the one-time recovery codes first and starts the session when the user continues', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });
      submitCode('123456');
      const data: LoginData = { token: 't', roles: ['Doctor'], recoveryCodes: ['AAA-111', 'BBB-222'] };
      http.expectOne(url).flush({ success: true, message: '', data });
      fixture.detectChanges();

      expect(root().textContent).toContain('Save your recovery codes');
      expect(root().textContent).toContain('AAA-111');
      expect(root().textContent).toContain('BBB-222');
      expect(startSession).not.toHaveBeenCalled();

      buttonWithText("I've saved these codes").click();
      expect(startSession).toHaveBeenCalledWith(data);
    });

    it('goes back to the credentials step', () => {
      signIn();
      answer({ requiresTwoFactor: true, roles: [] });
      buttonWithText('Back').click();
      fixture.detectChanges();

      expect(input('email')).not.toBeNull();
      expect(root().textContent).not.toContain('Two-Factor Authentication');
    });
  });

  it('opens the Google sign-in', () => {
    const googleLogin = spyOn(auth, 'googleLogin');
    buttonWithText('Sign in with Google').click();
    expect(googleLogin).toHaveBeenCalled();
  });

  it('shows and hides the password', () => {
    expect(input('password').type).toBe('password');
    (root().querySelector('button[matSuffix]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(input('password').type).toBe('text');
  });
});
