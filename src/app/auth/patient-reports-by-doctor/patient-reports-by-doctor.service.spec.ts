import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { PatientReportsByDoctorService } from './patient-reports-by-doctor.service';

describe('PatientReportsByDoctorService', () => {
  let service: PatientReportsByDoctorService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(PatientReportsByDoctorService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('posts the date range to the report endpoint and returns the doctor blocks', () => {
    let blocks: unknown;
    service
      .getCheckedPatientHistoryByDoctorReport({ fromDate: '2030-01-01', toDate: '2030-01-31' })
      .subscribe((r) => (blocks = r.data));

    const req = http.expectOne(APIPaths.GetCheckedPatientHistoryByDoctorReport);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ fromDate: '2030-01-01', toDate: '2030-01-31' });
    const data = [{ doctor: { doctorId: 'd1' }, totalPatients: 1, patients: [] }];
    req.flush({ success: true, message: '', data });
    expect(blocks).toEqual(data);
  });

  it('hands a success: false answer to the caller untouched', () => {
    let answer: unknown;
    service.getCheckedPatientHistoryByDoctorReport({ fromDate: null, toDate: null }).subscribe((r) => (answer = r));
    http.expectOne(APIPaths.GetCheckedPatientHistoryByDoctorReport).flush({ success: false, message: 'Not authorised', data: null });
    expect(answer).toEqual({ success: false, message: 'Not authorised', data: null });
  });
});
