import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { provideAppTesting } from '../../../testing/app-testing';
import { signInDashboardUser } from '../../dashboards/dashboard-testing';
import { StarterComponent } from './starter.component';

describe('StarterComponent', () => {
  let fixture: ComponentFixture<StarterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [StarterComponent], providers: [...provideAppTesting()] });
    signInDashboardUser();
    fixture = TestBed.createComponent(StarterComponent);
    fixture.detectChanges();
  });
  afterEach(() => localStorage.clear());

  it('lays out every dashboard card of the home page', () => {
    const root = fixture.nativeElement as HTMLElement;
    for (const selector of [
      'app-welcome',
      'app-customers',
      'app-projects',
      'app-revenue-forecast',
      'app-top-cards-component',
      'app-your-performance',
      'app-customers-week',
      'app-sales-overview',
    ]) {
      expect(root.querySelector(selector)).withContext(selector).not.toBeNull();
    }
  });

  it('asks the API for the six dashboard numbers', () => {
    const http = TestBed.inject(HttpTestingController);
    const urls = http.match(() => true).map((req) => req.request.url);
    expect(urls.sort()).toEqual([
      'api/Welcome/AllPatientWithFeeCount',
      'api/Welcome/AllPatientWithFeeCount',
      'api/Welcome/AllPatientYearlyWiseCount',
      'api/Welcome/CurrentWeekMonthWeekPatientCount',
      'api/Welcome/LastTwoWeekWeekPatientCount',
      'api/Welcome/LastWeekPatientFeeSum',
      'api/Welcome/PreviousDayPatientsRecord',
    ]);
  });
});
