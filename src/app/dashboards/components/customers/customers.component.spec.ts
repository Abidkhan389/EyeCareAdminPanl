import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppCustomersComponent } from './customers.component';

describe('AppCustomersComponent', () => {
  let fixture: ComponentFixture<AppCustomersComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppCustomersComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppCustomersComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  const heading = () => (fixture.nativeElement as HTMLElement).querySelector('h5')?.textContent?.trim();

  it('shows the total patient count from the API, asking for the signed-in user', () => {
    const req = http.expectOne('api/Welcome/AllPatientWithFeeCount');
    expect(req.request.body).toEqual(DASHBOARD_BODY);
    expect(heading()).toBe('');

    req.flush({ success: true, message: '', data: { patientCount: 128, patientFeeCount: 99000 } });
    fixture.detectChanges();

    expect(heading()).toBe('128');
  });

  it('draws the sparkline chart', () => {
    http.expectOne('api/Welcome/AllPatientWithFeeCount');
    expect((fixture.nativeElement as HTMLElement).querySelector('apx-chart')).not.toBeNull();
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/AllPatientWithFeeCount').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError }));
  });
});
