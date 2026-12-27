import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorAvailability } from '../models/doctor-availability.model';
import { DoctorAvailabilityService } from './doctor-availability.service';

const availability: DoctorAvailability = {
  availabilityId: 'a-1',
  doctorId: 'd-1',
  doctorName: 'Dr A',
  dayId: 1,
  dayName: 'Monday',
  doctorTimeSlots: [{ startTime: '09:00', endTime: '12:30' }],
  appointmentDurationMinutes: 15,
  createdAt: '2026-01-01T00:00:00',
  status: 1,
};

describe('DoctorAvailabilityService', () => {
  let service: DoctorAvailabilityService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(DoctorAvailabilityService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
  });
  afterEach(() => http.verify());

  it('posts the paging request and returns the page', () => {
    const request = { start: 0, limit: 5, sort: '', order: 'ASC', search: null, dayId: 2 };
    let result: unknown;
    service.getAllByProc(request).subscribe((r) => (result = r));

    const req = http.expectOne(APIPaths.getAllDoctorAvailability);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    const answer = { success: true, message: '', data: { totalCount: 1, dataList: [availability] } };
    req.flush(answer);

    expect(result).toEqual(answer);
    expect(fire).not.toHaveBeenCalled();
  });

  it('shows an error popup when the list answers success: false', () => {
    let success: boolean | undefined;
    service.getAllByProc({ start: 0, limit: 5, sort: '', order: 'ASC' }).subscribe((r) => (success = r.success));
    http.expectOne(APIPaths.getAllDoctorAvailability).flush({ success: false, message: 'No data', data: null });

    expect(success).toBeFalse();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'No data' }));
  });

  it('posts the status change without any popup of its own', () => {
    let success: boolean | undefined;
    service.activeInActive({ id: 'a-1', status: 0 }).subscribe((r) => (success = r.success));

    const req = http.expectOne(APIPaths.DoctorAvaailabilityActiveInActive);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'a-1', status: 0 });
    req.flush({ success: false, message: 'nope', data: null });

    expect(success).toBeFalse();
    expect(fire).not.toHaveBeenCalled();
  });

  it('gets one availability by the Id query parameter', () => {
    let data: DoctorAvailability | undefined;
    service.getById('a-1').subscribe((r) => (data = r.data));

    const req = http.expectOne((r) => r.url === APIPaths.getByIdDoctorAvaibality);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('Id')).toBe('a-1');
    req.flush({ success: true, message: '', data: availability });

    expect(data).toEqual(availability);
    expect(fire).not.toHaveBeenCalled();
  });

  it('shows an error popup when the availability is not found', () => {
    service.getById('missing').subscribe();
    http.expectOne((r) => r.url === APIPaths.getByIdDoctorAvaibality).flush({ success: false, message: 'Not found', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not found' }));
  });

  it('posts the add/edit model and shows the success message', () => {
    const request = {
      doctorId: 'd-1',
      appointmentDurationMinutes: 20,
      dayIds: [1, 3],
      doctorTimeSlots: [{ startTime: '09:00', endTime: '10:00' }],
    };
    let success: boolean | undefined;
    service.addEdit(request).subscribe((r) => (success = r.success));

    const req = http.expectOne(APIPaths.addEditDoctorAvaibality);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ success: true, message: 'Saved', data: null });

    expect(success).toBeTrue();
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Saved' }));
  });

  it('shows the error message when saving fails', () => {
    service.addEdit({ doctorId: 'd-1', appointmentDurationMinutes: 20, dayIds: [], doctorTimeSlots: [] }).subscribe();
    http.expectOne(APIPaths.addEditDoctorAvaibality).flush({ success: false, message: 'Bad slot', data: null });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Bad slot' }));
  });
});
