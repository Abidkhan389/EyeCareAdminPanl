import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppSalesOverviewComponent } from './sales-overview.component';

describe('AppSalesOverviewComponent', () => {
  let fixture: ComponentFixture<AppSalesOverviewComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppSalesOverviewComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppSalesOverviewComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  it('shows last week\'s fee sum next to the radial chart', () => {
    const req = http.expectOne('api/Welcome/LastWeekPatientFeeSum');
    expect(req.request.body).toEqual(DASHBOARD_BODY);

    req.flush({ success: true, message: '', data: { patientCount: 5, patientFeeCount: 7500 } });
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.label-1')?.textContent?.trim()).toBe('7500');
    expect(root.querySelector('apx-chart')).not.toBeNull();
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/LastWeekPatientFeeSum').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError }));
  });
});
