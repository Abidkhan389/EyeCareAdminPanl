import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { provideAppTesting } from 'src/testing/app-testing';
import { SavePatientDescriptionRequest } from '../models/patient-checkup-description.models';
import { PatientCheckUpDescriptionService, PatientCheckupPaths } from './patient-check-up-description.service';

describe('PatientCheckUpDescriptionService', () => {
  let service: PatientCheckUpDescriptionService;
  let http: HttpTestingController;
  let popup: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(PatientCheckUpDescriptionService);
    http = TestBed.inject(HttpTestingController);
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
  });
  afterEach(() => http.verify());

  it('getAllByProc posts the paging request and hands back the page unchanged', () => {
    const request = {
      start: 0, limit: 10, sort: 'doctorName', order: 'desc', search: null,
      firstName: '', lastName: '', city: '', cnic: '', phoneNumber: '', appoitmentDate: '2030-01-07',
    };
    let answer: unknown;
    service.getAllByProc(request).subscribe((r) => (answer = r));
    const req = http.expectOne(PatientCheckupPaths.getAll);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    const body = { success: true, message: '', data: { totalCount: 1, dataList: [{ prescriptionId: 'rx1' }] } };
    req.flush(body);
    expect(answer).toEqual(body);
    expect(popup).not.toHaveBeenCalled();
  });

  describe('activeInActive', () => {
    it('posts {id, status} and shows the server message as a success popup', () => {
      service.activeInActive({ id: 'rx1', status: 0 }).subscribe();
      const req = http.expectOne(PatientCheckupPaths.activeInActive);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'rx1', status: 0 });
      req.flush({ success: true, message: 'Updated', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Updated' }));
    });

    it('shows the server message as an error popup on success: false', () => {
      service.activeInActive({ id: 'rx1', status: 1 }).subscribe();
      http.expectOne(PatientCheckupPaths.activeInActive).flush({ success: false, message: 'Nope', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Nope' }));
    });
  });

  it('getPatientDescriptionById posts the prescription id as {id}', () => {
    let complaint: string | null | undefined;
    service.getPatientDescriptionById('rx1').subscribe((r) => (complaint = r.data.complaint));
    const req = http.expectOne(PatientCheckupPaths.getById);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'rx1' });
    req.flush({ success: true, message: '', data: { complaint: 'Blurred vision', medicine: [] } });
    expect(complaint).toBe('Blurred vision');
    expect(popup).not.toHaveBeenCalled();
  });

  it('getPatientDescriptionByIdForShowHistory posts the prescription id as {id}', () => {
    let name: string | undefined;
    service.getPatientDescriptionByIdForShowHistory('rx1').subscribe((r) => (name = r.data.firstName));
    const req = http.expectOne(PatientCheckupPaths.getByIdForHistory);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ id: 'rx1' });
    req.flush({ success: true, message: '', data: { firstName: 'Ali', medicine: [] } });
    expect(name).toBe('Ali');
  });

  describe('addPatientDescription', () => {
    const request = {
      patientId: 'p1', doctorId: 'd1', complaintOf: 'Pain', diagnosis: 'Dry eye', plan: null,
      medicine: [{ medicineId: 'm1', potencyId: 'po1', durationInDays: 5, morning: true }],
    } as unknown as SavePatientDescriptionRequest;

    it('posts to the Patient controller and shows the success message', () => {
      service.addPatientDescription(request).subscribe();
      const req = http.expectOne(PatientCheckupPaths.add);
      expect(PatientCheckupPaths.add.endsWith('/Patient/AddPatientDescription')).toBeTrue();
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush({ success: true, message: 'Prescription saved', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Prescription saved' }));
    });

    it('shows the server message of a business failure', () => {
      service.addPatientDescription(request).subscribe();
      http.expectOne(PatientCheckupPaths.add).flush({ success: false, message: 'At least one medicine must be provided.', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'At least one medicine must be provided.' }));
    });
  });
});
