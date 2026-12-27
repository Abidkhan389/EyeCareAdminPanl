import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from 'src/testing/app-testing';
import { SavePatientAppointmentRequest } from '../models/patient-appointment.models';
import { PatientAppointmentPaths, PatientAppointmentService } from './patient-appointment.service';

describe('PatientAppointmentService', () => {
  let service: PatientAppointmentService;
  let http: HttpTestingController;
  let popup: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(PatientAppointmentService);
    http = TestBed.inject(HttpTestingController);
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
  });
  afterEach(() => http.verify());

  const saveRequest: SavePatientAppointmentRequest = {
    firstName: 'Ali',
    lastName: 'Khan',
    gender: 'Male',
    doctorId: 'd1',
    doctorFee: 1500,
    age: 30,
    appoitmentDate: '2030-01-07T12:00:00.000Z',
    timeSlot: '09:00 AM',
    phoneNumber: '03001234567',
    cnic: '35201-1234567-1',
    city: 'Lahore',
    bloodType: null,
    maritalStatus: null,
    patientCheckUpDayId: 1,
  };

  it('getAllPatientAppointment posts the paging request and hands back the page unchanged', () => {
    const request = {
      start: 10, limit: 5, sort: 'firstName', order: 'asc', search: null,
      firstName: 'Al', lastName: null, city: null, cnic: null, mobileNumber: null, appoitmentDate: null,
    };
    let answer: unknown;
    service.getAllPatientAppointment(request).subscribe((r) => (answer = r));

    const req = http.expectOne(PatientAppointmentPaths.getAll);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    const body = { success: true, message: '', data: { totalCount: 1, dataList: [{ patientId: 'p1' }] } };
    req.flush(body);
    expect(answer).toEqual(body);
    expect(popup).not.toHaveBeenCalled();
  });

  it('getAllPatientAppointment trims text fields like the old ApiService did', () => {
    service
      .getAllPatientAppointment({
        start: 0, limit: 5, sort: '', order: 'ASC', search: null,
        firstName: '  Ali ', lastName: null, city: null, cnic: null, mobileNumber: null, appoitmentDate: null,
      })
      .subscribe();
    const req = http.expectOne(PatientAppointmentPaths.getAll);
    expect(req.request.body.firstName).toBe('Ali');
    req.flush({ success: true, message: '', data: { totalCount: 0, dataList: [] } });
  });

  it('getAllDoctors reads the doctor list without any popup of its own', () => {
    let answer: unknown;
    service.getAllDoctors().subscribe((r) => (answer = r));
    const req = http.expectOne(APIPaths.getAllDoctors);
    expect(req.request.method).toBe('GET');
    req.flush({ success: false, message: 'none', data: null });
    expect(answer).toEqual({ success: false, message: 'none', data: null });
    expect(popup).not.toHaveBeenCalled();
  });

  describe('patientAppointmentStatus', () => {
    it('posts {id, status} and shows the server message as a success popup', () => {
      service.patientAppointmentStatus({ id: 'p1', status: 0 }).subscribe();
      const req = http.expectOne(PatientAppointmentPaths.activeInActive);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'p1', status: 0 });
      req.flush({ success: true, message: 'Status changed', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Status changed' }));
    });

    it('shows the server message as an error popup when the answer is success: false', () => {
      let success: boolean | undefined;
      service.patientAppointmentStatus({ id: 'p1', status: 1 }).subscribe((r) => (success = r.success));
      http.expectOne(PatientAppointmentPaths.activeInActive).flush({ success: false, message: 'Not allowed', data: null });
      expect(success).toBeFalse();
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Not allowed' }));
    });
  });

  it('getPatientAppointmentById sends the id as the PatientId query parameter', () => {
    let name: string | undefined;
    service.getPatientAppointmentById('p-1').subscribe((r) => (name = r.data.firstName));
    const req = http.expectOne((r) => r.url === PatientAppointmentPaths.getById);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('PatientId')).toBe('p-1');
    req.flush({ success: true, message: '', data: { patientId: 'p-1', firstName: 'Ali' } });
    expect(name).toBe('Ali');
    expect(popup).not.toHaveBeenCalled();
  });

  describe('addEditPatientAppointment', () => {
    it('posts the model with the CNIC exactly as typed (dashes kept)', () => {
      service.addEditPatientAppointment(saveRequest).subscribe();
      const req = http.expectOne(PatientAppointmentPaths.addEdit);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(saveRequest);
      expect(req.request.body.cnic).toBe('35201-1234567-1');
      req.flush({ success: true, message: 'Saved', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Saved' }));
    });

    it('shows the validation message of a business failure', () => {
      service.addEditPatientAppointment(saveRequest).subscribe();
      http.expectOne(PatientAppointmentPaths.addEdit).flush({ success: false, message: 'Slot already booked', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Slot already booked' }));
    });

    it('lets an HTTP failure through to the caller', () => {
      let failed = false;
      service.addEditPatientAppointment(saveRequest).subscribe({ error: () => (failed = true) });
      http.expectOne(PatientAppointmentPaths.addEdit).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(failed).toBeTrue();
    });
  });

  it('addEditPatientDiscount posts the discount and shows the server message', () => {
    service.addEditPatientDiscount({ discountFee: 200, patientId: 'p1', doctorId: 'd1' }).subscribe();
    const req = http.expectOne(PatientAppointmentPaths.discount);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ discountFee: 200, patientId: 'p1', doctorId: 'd1' });
    req.flush({ success: true, message: 'Discount saved', data: null });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Discount saved' }));
  });

  it('getDoctorAppointmentsSlotsOfDay posts the day/doctor/date and leaves failures to the caller', () => {
    const request = { dayId: 1, doctorId: 'd1', appointmentDate: '2030-01-07T00:00:00.000Z' };
    let answer: unknown;
    service.getDoctorAppointmentsSlotsOfDay(request).subscribe((r) => (answer = r));
    const req = http.expectOne(PatientAppointmentPaths.doctorSlots);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ success: false, message: 'Doctor is not available', data: null });
    expect(answer).toEqual({ success: false, message: 'Doctor is not available', data: null });
    expect(popup).not.toHaveBeenCalled();
  });

  describe('updatePatientAppointmentStatus', () => {
    it('posts {patientId, doctorId} to the configured path and stays quiet on success', () => {
      service.updatePatientAppointmentStatus({ patientId: 'p1', doctorId: 'd1' }).subscribe();
      const req = http.expectOne(APIPaths.updatePatientAppointmentStatus);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ patientId: 'p1', doctorId: 'd1' });
      req.flush({ success: true, message: 'Done', data: null });
      expect(popup).not.toHaveBeenCalled();
    });

    it('shows the server message when it fails', () => {
      let success: boolean | undefined;
      service.updatePatientAppointmentStatus({ patientId: 'p1', doctorId: 'd1' }).subscribe((r) => (success = r.success));
      http.expectOne(APIPaths.updatePatientAppointmentStatus).flush({ success: false, message: 'Already checked', data: null });
      expect(success).toBeFalse();
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Already checked' }));
    });
  });
});
