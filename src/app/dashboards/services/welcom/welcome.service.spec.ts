import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { DASHBOARD_BODY, signInDashboardUser } from '../../dashboard-testing';
import { WelcomeService } from './welcome.service';

describe('WelcomeService', () => {
  let service: WelcomeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    signInDashboardUser();
    service = TestBed.inject(WelcomeService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  const queries: { name: string; call: () => unknown; url: string; data: unknown }[] = [
    {
      name: 'getCurrentWeekAndMonthCount',
      call: () => service.getCurrentWeekAndMonthCount(),
      url: 'api/Welcome/CurrentWeekMonthWeekPatientCount',
      data: { currentWeekPatientCount: 3, currentMonthPatientCount: 12 },
    },
    {
      name: 'allPatientWithFeeCount',
      call: () => service.allPatientWithFeeCount(),
      url: 'api/Welcome/AllPatientWithFeeCount',
      data: { patientCount: 40, patientFeeCount: 60000 },
    },
    {
      name: 'lastWeekPatientWithFeeSum',
      call: () => service.lastWeekPatientWithFeeSum(),
      url: 'api/Welcome/LastWeekPatientFeeSum',
      data: { patientCount: 5, patientFeeCount: 7500 },
    },
    {
      name: 'allPatientRevenueYearlyWise',
      call: () => service.allPatientRevenueYearlyWise(),
      url: 'api/Welcome/AllPatientYearlyWiseCount',
      data: [{ name: '2026', data: [1, 2, 3] }],
    },
    {
      name: 'lastTwoWeekPatientCount',
      call: () => service.lastTwoWeekPatientCount(),
      url: 'api/Welcome/LastTwoWeekWeekPatientCount',
      data: { lastWeekPatientCount: 9, secondLastWeekPatientCount: 4 },
    },
    {
      name: 'previousDayPatientsRecord',
      call: () => service.previousDayPatientsRecord(),
      url: 'api/Welcome/PreviousDayPatientsRecord',
      data: { previousDayPatientChecked: 6, previousDayPatientUnChecked: 2, previousDayPatientTotal: 8 },
    },
  ];

  for (const query of queries) {
    it(`${query.name} posts the signed-in user to ${query.url} and returns the typed answer`, () => {
      let result: unknown;
      (query.call() as { subscribe: (next: (value: unknown) => void) => void }).subscribe((value) => (result = value));

      const req = http.expectOne(query.url);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(DASHBOARD_BODY);
      req.flush({ success: true, message: '', data: query.data });

      expect(result).toEqual({ success: true, message: '', data: query.data });
    });
  }
});
