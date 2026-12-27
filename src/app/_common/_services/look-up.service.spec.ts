import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { provideAppTesting } from 'src/testing/app-testing';
import { APIPaths } from '../constant';
import { LookUpService } from './look-up.service';

describe('LookUpService', () => {
  let service: LookUpService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(LookUpService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('returns the doctors from a successful answer', () => {
    let doctors: unknown;
    service.getAllDoctors().subscribe((d) => (doctors = d));
    const req = http.expectOne(APIPaths.getAllDoctors);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: '', data: [{ id: '1', userName: 'Dr A', fee: 1500 }] });
    expect(doctors).toEqual([{ id: '1', userName: 'Dr A', fee: 1500 }]);
  });

  it('answers [] when the server reports a failure', () => {
    let doctors: unknown;
    service.getAllDoctors().subscribe((d) => (doctors = d));
    http.expectOne(APIPaths.getAllDoctors).flush({ success: false, message: 'none', data: null });
    expect(doctors).toEqual([]);
  });

  it('answers [] when the request itself fails', () => {
    let doctors: unknown;
    service.getAllDoctors().subscribe((d) => (doctors = d));
    http.expectOne(APIPaths.getAllDoctors).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(doctors).toEqual([]);
  });
});
