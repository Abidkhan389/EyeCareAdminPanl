import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppWelcomeComponent } from './welcome.component';

describe('AppWelcomeComponent', () => {
  let fixture: ComponentFixture<AppWelcomeComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppWelcomeComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppWelcomeComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('greets the signed-in user by name', () => {
    http.expectOne('api/Welcome/CurrentWeekMonthWeekPatientCount');
    expect(text()).toContain('Ada Khan');
  });

  it('asks for the counts of the signed-in user and shows them', () => {
    const req = http.expectOne('api/Welcome/CurrentWeekMonthWeekPatientCount');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(DASHBOARD_BODY);

    req.flush({ success: true, message: '', data: { currentMonthPatientCount: 42, currentWeekPatientCount: 11 } });
    fixture.detectChanges();

    const numbers = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('h5')).map((h) => h.textContent?.trim());
    expect(numbers).toEqual(['42', '11']);
  });

  it('shows the counts empty until the answer arrives and when the server reports a failure', () => {
    http.expectOne('api/Welcome/CurrentWeekMonthWeekPatientCount').flush({ success: false, message: 'no', data: null });
    fixture.detectChanges();

    const numbers = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('h5')).map((h) => h.textContent?.trim());
    expect(numbers).toEqual(['', '']);
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/CurrentWeekMonthWeekPatientCount').flush('boom', { status: 500, statusText: 'Server Error' });

    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError, icon: 'error' }));
  });
});
