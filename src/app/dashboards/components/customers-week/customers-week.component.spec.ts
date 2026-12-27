import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessages } from '../../../_common/constant';
import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser, spyOnPopup } from '../../dashboard-testing';
import { AppCustomersWeekComponent, weekRange } from './customers-week.component';

describe('weekRange', () => {
  it('spans Monday to Sunday of the week that contains the date', () => {
    expect(weekRange(new Date(Date.UTC(2026, 11, 27)))).toBe('December 21 - December 27'); // a Sunday
    expect(weekRange(new Date(Date.UTC(2026, 11, 23)))).toBe('December 21 - December 27'); // a Wednesday
    expect(weekRange(new Date(Date.UTC(2026, 11, 21)))).toBe('December 21 - December 27'); // a Monday
  });
});

describe('AppCustomersWeekComponent', () => {
  let fixture: ComponentFixture<AppCustomersWeekComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppCustomersWeekComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppCustomersWeekComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  const valueSpans = () =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.justify-content-between > span:last-child')).map((s) =>
      s.textContent?.trim(),
    );

  it('shows this week\'s range and the last two weeks\' patient counts', () => {
    const req = http.expectOne('api/Welcome/LastTwoWeekWeekPatientCount');
    expect(req.request.body).toEqual(DASHBOARD_BODY);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(weekRange(new Date()));

    req.flush({ success: true, message: '', data: { lastWeekPatientCount: 9, secondLastWeekPatientCount: 4 } });
    fixture.detectChanges();

    expect(valueSpans()).toContain('9');
    expect(valueSpans()).toContain('4');
  });

  it('shows the server error popup when the request fails', () => {
    const popup = spyOnPopup();
    http.expectOne('api/Welcome/LastTwoWeekWeekPatientCount').flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ text: ResultMessages.serverError }));
  });
});
