import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { provideAppTesting } from '../../../../testing/app-testing';
import { AlertService } from '../../../shared/services/alert.service';
import { ALERT_TYPE } from '../../../shared/models/alert';
import { AppSideRegisterComponent } from './side-register.component';

describe('AppSideRegisterComponent', () => {
  let fixture: ComponentFixture<AppSideRegisterComponent>;
  let http: HttpTestingController;
  const url = `${environment.baseUrl}Administrator/UserRegister`;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppSideRegisterComponent], providers: [...provideAppTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppSideRegisterComponent);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  const root = () => fixture.nativeElement as HTMLElement;
  const input = (name: string) => root().querySelector(`input[formControlName="${name}"]`) as HTMLInputElement;

  function type(name: string, value: string): void {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }
  function fillValid(): void {
    type('uname', 'ada@clinic.test');
    type('password', 'Abcdef!1');
    type('cpassword', 'Abcdef!1');
  }
  const submit = () => {
    root().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  it('does not send anything while the form is invalid', () => {
    type('uname', 'not-an-email');
    submit();
    http.expectNone(url);
    expect(() => http.verify()).not.toThrow();
  });

  it('sends the e-mail or phone number and both passwords', () => {
    fillValid();
    submit();

    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ uname: 'ada@clinic.test', password: 'Abcdef!1', cpassword: 'Abcdef!1' });
    req.flush({ success: true, message: '', data: null });
  });

  it('goes to the success page after a successful registration', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    fillValid();
    submit();
    http.expectOne(url).flush({ success: true, message: '', data: null });

    expect(navigate).toHaveBeenCalledWith(['authentication/registersuccess']);
  });

  it('alerts the user when the server refuses the registration', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    const alert = spyOn(TestBed.inject(AlertService), 'alert');
    fillValid();
    submit();
    http.expectOne(url).flush({ success: false, message: 'exists', data: null });

    expect(navigate).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith('Fialed to register. Please contact admin if issue persists!', ALERT_TYPE.ERROR);
  });

  it('shows what is wrong with the user name once it is touched', () => {
    type('uname', 'abc');
    input('uname').dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(root().textContent).toContain('Name should be 6 character.');
  });

  it('toggles the password between hidden and visible', () => {
    expect(input('password').type).toBe('password');
    (root().querySelector('button[matSuffix]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(input('password').type).toBe('text');
  });
});
