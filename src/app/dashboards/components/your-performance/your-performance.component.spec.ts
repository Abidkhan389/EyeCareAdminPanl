import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppYourPerformanceComponent } from './your-performance.component';

describe('AppYourPerformanceComponent', () => {
  let fixture: ComponentFixture<AppYourPerformanceComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppYourPerformanceComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppYourPerformanceComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  const root = () => fixture.nativeElement as HTMLElement;

  it('shows nothing (and no chart) before the answer arrives', () => {
    http.expectOne('api/Welcome/PreviousDayPatientsRecord');
    expect(root().querySelectorAll('h6').length).toBe(0);
    expect(root().querySelector('apx-chart')).toBeNull();
  });

  it('lists checked, unchecked and total patients of the previous day and draws the donut', () => {
    const req = http.expectOne('api/Welcome/PreviousDayPatientsRecord');
    expect(req.request.body).toEqual(DASHBOARD_BODY);

    req.flush({
      success: true,
      message: '',
      data: { previousDayPatientChecked: 6, previousDayPatientUnChecked: 2, previousDayPatientTotal: 8 },
    });
    fixture.detectChanges();

    const rows = Array.from(root().querySelectorAll('.hstack')).map((row) => row.textContent?.replace(/\s+/g, ' ').trim());
    expect(rows).toEqual(['6 Checked', '2 unChecked', '8 Total']);
    expect(root().querySelector('h2')?.textContent?.trim()).toBe('8');
    expect(root().querySelector('apx-chart')).not.toBeNull();
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/PreviousDayPatientsRecord').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError }));
  });
});
