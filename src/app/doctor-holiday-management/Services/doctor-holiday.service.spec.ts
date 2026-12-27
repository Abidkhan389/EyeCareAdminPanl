import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorHoliday, DoctorHolidayDetail } from '../models/doctor-holiday.model';
import { DoctorHolidayService } from './doctor-holiday.service';

const holiday: DoctorHoliday = {
  doctorHolidayId: 'h-1',
  doctorId: 'd-1',
  firstName: 'Ann',
  lastName: 'Lee',
  fromDate: '2027-01-04T00:00:00',
  toDate: '2027-01-06T00:00:00',
  dayName: ['Monday', 'Tuesday', 'Wednesday'],
  reason: 'Conference',
  status: 1,
  serialNo: 1,
};

describe('DoctorHolidayService', () => {
  let service: DoctorHolidayService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(DoctorHolidayService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
  });
  afterEach(() => http.verify());

  it('posts the paging and filter request and returns the page', () => {
    const request = { start: 5, limit: 5, sort: 'firstName', order: 'asc', search: null, firstName: 'An', fromDate: '2027-01-01' };
    let data: unknown;
    service.getAllByProcDoctorHolidays(request).subscribe((r) => (data = r.data));

    const req = http.expectOne(APIPaths.getAllByProcDoctorHolidays);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ success: true, message: '', data: { totalCount: 1, dataList: [holiday] } });

    expect(data).toEqual({ totalCount: 1, dataList: [holiday] });
    expect(fire).not.toHaveBeenCalled();
  });

  it('shows an error popup when the list answers success: false', () => {
    let success: boolean | undefined;
    service.getAllByProcDoctorHolidays({ start: 0, limit: 5, sort: '', order: 'ASC' }).subscribe((r) => (success = r.success));
    http.expectOne(APIPaths.getAllByProcDoctorHolidays).flush({ success: false, message: 'Broken', data: null });
    expect(success).toBeFalse();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Broken' }));
  });

  it('posts the status change without a popup of its own', () => {
    service.activeInActive({ id: 'h-1', status: 1 }).subscribe();
    const req = http.expectOne(APIPaths.activeInActive);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'h-1', status: 1 });
    req.flush({ success: false, message: 'No', data: null });
    expect(fire).not.toHaveBeenCalled();
  });

  it('posts the id to load one holiday', () => {
    const detail: DoctorHolidayDetail = { doctorHolidayId: 'h-1', doctorId: 'd-1', fromDate: 'a', toDate: 'b', reason: 'r' };
    let data: DoctorHolidayDetail | undefined;
    service.getByIdDoctorHoliday({ doctorHolidayId: 'h-1' }).subscribe((r) => (data = r.data));
    const req = http.expectOne(APIPaths.getByIdDoctorHoliday);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ doctorHolidayId: 'h-1' });
    req.flush({ success: true, message: '', data: detail });
    expect(data).toEqual(detail);
  });

  it('shows an error popup when the holiday is not found', () => {
    service.getByIdDoctorHoliday({ doctorHolidayId: 'x' }).subscribe();
    http.expectOne(APIPaths.getByIdDoctorHoliday).flush({ success: false, message: 'Not found', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not found' }));
  });

  it('posts the doctor id and returns the holiday ranges (patient appointment form)', () => {
    let data: unknown;
    service.getDoctorHolidayByDoctorIdForPatientAppointment({ DoctorId: 'd-1' }).subscribe((r) => (data = r.data));
    const req = http.expectOne(APIPaths.getDoctorHolidayByDoctorIdForPatientAppointment);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ DoctorId: 'd-1' });
    req.flush({ success: true, message: '', data: [{ fromDate: '2027-01-04T00:00:00', toDate: '2027-01-06T00:00:00' }] });
    expect(data).toEqual([{ fromDate: '2027-01-04T00:00:00', toDate: '2027-01-06T00:00:00' }]);
    expect(fire).not.toHaveBeenCalled();
  });

  it('shows an error popup when the ranges cannot be loaded', () => {
    service.getDoctorHolidayByDoctorIdForPatientAppointment({ DoctorId: 'd-1' }).subscribe();
    http.expectOne(APIPaths.getDoctorHolidayByDoctorIdForPatientAppointment).flush({ success: false, message: 'None', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'None' }));
  });

  it('posts the add/edit model and shows the success message', () => {
    const request = { doctorId: 'd-1', fromDate: '2027-01-04T00:00:00.000Z', toDate: '2027-01-05T00:00:00.000Z', reason: 'Trip' };
    let success: boolean | undefined;
    service.addEditDoctorHoliday(request).subscribe((r) => (success = r.success));
    const req = http.expectOne(APIPaths.addEditDoctorHoliday);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ success: true, message: 'Saved', data: null });
    expect(success).toBeTrue();
    expect(fire).toHaveBeenCalledOnceWith(jasmine.objectContaining({ icon: 'success', text: 'Saved' }));
  });

  it('shows the conflict message once when saving fails', () => {
    service.addEditDoctorHoliday({ doctorId: 'd-1', fromDate: 'a', toDate: 'b', reason: 'Trip' }).subscribe();
    http.expectOne(APIPaths.addEditDoctorHoliday).flush({ success: false, message: 'Overlaps', data: null });
    expect(fire).toHaveBeenCalledOnceWith(jasmine.objectContaining({ icon: 'error', text: 'Overlaps' }));
  });
});
