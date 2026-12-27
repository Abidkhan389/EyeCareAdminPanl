import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from 'src/testing/app-testing';
import { APIPaths } from '../../_common/constant';
import { MedicinesService } from './medicines.service';

describe('MedicinesService', () => {
  let service: MedicinesService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(MedicinesService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as SweetAlertResult);
  });
  afterEach(() => http.verify());

  const popup = () => fire.calls.allArgs().map(([options]) => options as { icon: string; text: string });

  describe('getAllMedicines', () => {
    const request = { start: 0, limit: 5, sort: 'medicineName', order: 'asc', search: null, medicineName: 'Pan' };

    it('posts the paging model and returns the page', () => {
      const page = { totalCount: 1, dataList: [{ id: 'm1', medicineName: 'Panadol' }] };
      let result: unknown;
      service.getAllMedicines(request).subscribe((r) => (result = r));
      const req = http.expectOne(APIPaths.getAllMedicines);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush({ success: true, message: '', data: page });
      expect(result).toEqual({ success: true, message: '', data: page });
      expect(fire).not.toHaveBeenCalled();
    });

    it('shows the failure message in a popup and still answers', () => {
      let success: boolean | undefined;
      service.getAllMedicines(request).subscribe((r) => (success = r.success));
      http.expectOne(APIPaths.getAllMedicines).flush({ success: false, message: 'No medicines', data: null });
      expect(success).toBeFalse();
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'No medicines' })]);
    });
  });

  describe('updateMedicinesStatus', () => {
    it('posts id and status and shows no popup itself', () => {
      let message: string | undefined;
      service.updateMedicinesStatus({ id: 'm1', status: 0 }).subscribe((r) => (message = r.message));
      const req = http.expectOne(APIPaths.updateMedicinesStatus);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'm1', status: 0 });
      req.flush({ success: false, message: 'Not allowed', data: null });
      expect(message).toBe('Not allowed');
      expect(fire).not.toHaveBeenCalled();
    });
  });

  describe('getMedicineById', () => {
    it('sends the id as the Id query parameter and returns the medicine', () => {
      let name: string | undefined;
      service.getMedicineById('m1').subscribe((r) => (name = r.data.medicineName));
      const req = http.expectOne((r) => r.url === APIPaths.GetMedicineById);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('Id')).toBe('m1');
      req.flush({ success: true, message: '', data: { medicineName: 'Panadol' } });
      expect(name).toBe('Panadol');
    });

    it('shows the failure popup', () => {
      service.getMedicineById('m1').subscribe();
      http.expectOne((r) => r.url === APIPaths.GetMedicineById).flush({ success: false, message: 'Not found', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'Not found' })]);
    });
  });

  describe('addEditMedicines', () => {
    const model = {
      medicineName: 'Panadol',
      medicineTypeId: 't1',
      medicineTypePotencyId: 'p1',
      expiryDate: '2030-01-01',
    };

    it('posts the model and shows the success popup', () => {
      service.addEditMedicines(model).subscribe();
      const req = http.expectOne(APIPaths.AddEditmedicine);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(model);
      req.flush({ success: true, message: 'Saved', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'success', text: 'Saved' })]);
    });

    it('shows the error popup when the server refuses', () => {
      let success: boolean | undefined;
      service.addEditMedicines(model).subscribe((r) => (success = r.success));
      http.expectOne(APIPaths.AddEditmedicine).flush({ success: false, message: 'Duplicate', data: null });
      expect(success).toBeFalse();
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'Duplicate' })]);
    });
  });

  describe('lookups', () => {
    it('getAllDoctors reads the doctors with a GET', () => {
      let count = 0;
      service.getAllDoctors().subscribe((r) => (count = r.data.length));
      const req = http.expectOne(APIPaths.getAllDoctors);
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, message: '', data: [{ id: 'd1', userName: 'Dr A', fee: 1 }] });
      expect(count).toBe(1);
    });

    it('getAllDoctors shows a popup on failure', () => {
      service.getAllDoctors().subscribe();
      http.expectOne(APIPaths.getAllDoctors).flush({ success: false, message: 'No doctors', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'No doctors' })]);
    });

    it('getAllMedicineTypes reads the types with a GET', () => {
      let types: unknown;
      service.getAllMedicineTypes().subscribe((r) => (types = r.data));
      const req = http.expectOne(APIPaths.getMedicineTypesList);
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, message: '', data: [{ medicineTypeId: 't1', medicineTypeName: 'Tablet' }] });
      expect(types).toEqual([{ medicineTypeId: 't1', medicineTypeName: 'Tablet' }]);
    });

    it('getAllMedicineTypes shows a popup on failure', () => {
      service.getAllMedicineTypes().subscribe();
      http.expectOne(APIPaths.getMedicineTypesList).flush({ success: false, message: 'No types', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'No types' })]);
    });

    it('getPotencyListByType sends the type id as the Id query parameter', () => {
      let potencies: unknown;
      service.getPotencyListByType('t1').subscribe((r) => (potencies = r.data));
      const req = http.expectOne((r) => r.url === APIPaths.getMedicinePotencyByMedicineTypeId);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('Id')).toBe('t1');
      req.flush({ success: true, message: '', data: [{ medicineTypePotencyId: 'p1', medicineTypeId: 't1', potency: '500mg' }] });
      expect(potencies).toEqual([{ medicineTypePotencyId: 'p1', medicineTypeId: 't1', potency: '500mg' }]);
    });

    it('getPotencyListByType shows a popup on failure', () => {
      service.getPotencyListByType('t1').subscribe();
      http
        .expectOne((r) => r.url === APIPaths.getMedicinePotencyByMedicineTypeId)
        .flush({ success: false, message: 'No potency', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'No potency' })]);
    });
  });

  describe('doctor medicines', () => {
    it('getAllDoctorMedicine posts the doctor id', () => {
      let medicines: unknown;
      service.getAllDoctorMedicine({ doctorId: 'd1' }).subscribe((r) => (medicines = r.data));
      const req = http.expectOne(APIPaths.getAllDoctorMedicine);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ doctorId: 'd1' });
      req.flush({ success: true, message: '', data: [{ medicineId: 'm1', medicineName: 'Panadol' }] });
      expect(medicines).toEqual([{ medicineId: 'm1', medicineName: 'Panadol' }]);
    });

    it('getAllDoctorMedicine shows a popup on failure', () => {
      service.getAllDoctorMedicine({ doctorId: 'd1' }).subscribe();
      http.expectOne(APIPaths.getAllDoctorMedicine).flush({ success: false, message: 'Nothing', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'Nothing' })]);
    });

    it('GetDoctorMedicinePotencyById posts the medicine id', () => {
      let potencies: unknown;
      service.GetDoctorMedicinePotencyById({ medicineId: 'm1' }).subscribe((r) => (potencies = r.data));
      const req = http.expectOne(APIPaths.getDoctorMedicinePotencyById);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ medicineId: 'm1' });
      req.flush({ success: true, message: '', data: [{ potencyId: 'p1', potency: '500mg' }] });
      expect(potencies).toEqual([{ potencyId: 'p1', potency: '500mg' }]);
    });

    it('GetDoctorMedicinePotencyById shows a popup on failure', () => {
      service.GetDoctorMedicinePotencyById({ medicineId: 'm1' }).subscribe();
      http.expectOne(APIPaths.getDoctorMedicinePotencyById).flush({ success: false, message: 'None', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'None' })]);
    });

    it('addEditDoctorMedicines posts the mapping and shows the success popup', () => {
      const model = { medicineId: 'm1', doctorIds: [{ doctorId: 'd1' }] };
      service.addEditDoctorMedicines(model).subscribe();
      const req = http.expectOne(APIPaths.createDoctorMedicineMapping);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(model);
      req.flush({ success: true, message: 'Mapped', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'success', text: 'Mapped' })]);
    });

    it('addEditDoctorMedicines shows the error popup on failure', () => {
      service.addEditDoctorMedicines({ medicineId: 'm1', doctorIds: [] }).subscribe();
      http.expectOne(APIPaths.createDoctorMedicineMapping).flush({ success: false, message: 'Refused', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'Refused' })]);
    });

    it('getDoctorMedicineMapping sends the medicine id as the medicineId query parameter', () => {
      let mapping: unknown;
      service.getDoctorMedicineMapping('m1').subscribe((r) => (mapping = r.data));
      const req = http.expectOne((r) => r.url === APIPaths.getDoctorMedicineMappingList);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('medicineId')).toBe('m1');
      req.flush({ success: true, message: '', data: { medicineId: 'm1', doctorIds: [{ doctorId: 'd1' }] } });
      expect(mapping).toEqual({ medicineId: 'm1', doctorIds: [{ doctorId: 'd1' }] });
    });

    it('getDoctorMedicineMapping shows a popup on failure', () => {
      service.getDoctorMedicineMapping('m1').subscribe();
      http
        .expectOne((r) => r.url === APIPaths.getDoctorMedicineMappingList)
        .flush({ success: false, message: 'Gone', data: null });
      expect(popup()).toEqual([jasmine.objectContaining({ icon: 'error', text: 'Gone' })]);
    });
  });
});
