import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { RegistrationSuccessComponent } from './registration-success.component';

describe('RegistrationSuccessComponent', () => {
  let fixture: ComponentFixture<RegistrationSuccessComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RegistrationSuccessComponent], providers: [...provideAppTesting()] });
    fixture = TestBed.createComponent(RegistrationSuccessComponent);
    fixture.detectChanges();
  });

  it('tells the user the registration worked and links back to the login page', () => {
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h2')?.textContent).toContain('Registration Successfull!');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/authentication/login');
  });
});
