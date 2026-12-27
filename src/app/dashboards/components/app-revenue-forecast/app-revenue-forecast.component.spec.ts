import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppRevenueForecastComponent } from './app-revenue-forecast.component';

describe('AppRevenueForecastComponent', () => {
  let fixture: ComponentFixture<AppRevenueForecastComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppRevenueForecastComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppRevenueForecastComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  const chart = () => (fixture.nativeElement as HTMLElement).querySelector('apx-chart');

  it('lists the current and the two previous years in the legend', () => {
    http.expectOne('api/Welcome/AllPatientYearlyWiseCount');
    const year = new Date().getFullYear();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain(String(year));
    expect(text).toContain(String(year - 1));
    expect(text).toContain(String(year - 2));
  });

  it('draws no chart until the yearly series arrive (it must not read them before)', () => {
    const req = http.expectOne('api/Welcome/AllPatientYearlyWiseCount');
    expect(req.request.body).toEqual(DASHBOARD_BODY);
    expect(chart()).toBeNull();

    req.flush({ success: true, message: '', data: [{ name: '2026', data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }] });
    fixture.detectChanges();

    expect(chart()).not.toBeNull();
  });

  it('draws no chart when the server reports a failure', () => {
    http.expectOne('api/Welcome/AllPatientYearlyWiseCount').flush({ success: false, message: 'no', data: null });
    fixture.detectChanges();
    expect(chart()).toBeNull();
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/AllPatientYearlyWiseCount').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError }));
  });
});
