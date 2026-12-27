import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AppSideForgotPasswordComponent } from './side-forgot-password.component';

describe('AppSideForgotPasswordComponent', () => {
  let fixture: ComponentFixture<AppSideForgotPasswordComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppSideForgotPasswordComponent], providers: [...provideAppTesting()] });
    fixture = TestBed.createComponent(AppSideForgotPasswordComponent);
    fixture.detectChanges();
  });

  const root = () => fixture.nativeElement as HTMLElement;
  const submitButton = () => root().querySelector('button[type="submit"], form button') as HTMLButtonElement;

  it('disables the button until an e-mail is typed', () => {
    expect(submitButton().disabled).toBeTrue();

    const input = root().querySelector('input[formControlName="email"]') as HTMLInputElement;
    input.value = 'ada@clinic.test';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(submitButton().disabled).toBeFalse();
  });

  it('returns to the home page on submit', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    const input = root().querySelector('input[formControlName="email"]') as HTMLInputElement;
    input.value = 'ada@clinic.test';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    root().querySelector('form')!.dispatchEvent(new Event('submit'));

    expect(navigate).toHaveBeenCalledWith(['/']);
  });
});
