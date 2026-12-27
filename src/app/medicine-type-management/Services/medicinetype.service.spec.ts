import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from 'src/testing/app-testing';
import { APIPaths } from '../../_common/constant';
import { MedicinetypeService } from './medicinetype.service';

describe('MedicinetypeService', () => {
  let service: MedicinetypeService;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provideAppTesting()] });
    service = TestBed.inject(MedicinetypeService);
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
  });
  afterEach(() => http.verify());

  const table = { start: 0, limit: 5, sort: '', order: 'ASC', search: null, typeName: ' Tablet ' };

  describe('getAllMedicineType', () => {
    it('posts the paging model (strings trimmed) and returns the page untouched', () => {
      let result: unknown;
      service.getAllMedicineType({ ...table }).subscribe((r) => (result = r));

      const req = http.expectOne(APIPaths.getAllMedicineType);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ ...table, typeName: 'Tablet' });
      const answer = {
        success: true,
        message: 'ok',
        data: { totalCount: 1, dataList: [{ id: '1', typeName: 'Tablet', medicinePotency: ['5 mg'], status: 1, serialNo: 1 }] },
      };
      req.flush(answer);

      expect(result).toEqual(answer);
      expect(fire).not.toHaveBeenCalled();
    });

    it('shows the server message in an error popup when the answer is a failure', () => {
      service.getAllMedicineType({ ...table }).subscribe();
      http.expectOne(APIPaths.getAllMedicineType).flush({ success: false, message: 'Nothing here', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Nothing here', icon: 'error' }));
    });
  });

  describe('updateMedicineTypeStatus', () => {
    it('posts id and status and shows the success message', () => {
      let result: unknown;
      service.updateMedicineTypeStatus({ id: 'abc', status: 1 }).subscribe((r) => (result = r));

      const req = http.expectOne(APIPaths.updateMedicineTypeStatus);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ id: 'abc', status: 1 });
      req.flush({ success: true, message: 'Updated', data: null });

      expect(result).toEqual({ success: true, message: 'Updated', data: null });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Updated', icon: 'success' }));
    });

    it('shows the server message in an error popup and still answers with the failure', () => {
      let success: boolean | undefined;
      service.updateMedicineTypeStatus({ id: 'abc', status: 0 }).subscribe((r) => (success = r.success));
      http.expectOne(APIPaths.updateMedicineTypeStatus).flush({ success: false, message: 'Not found', data: null });

      expect(success).toBeFalse();
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Not found', icon: 'error' }));
    });
  });

  describe('getMedicineTypeById', () => {
    it('sends the id as the Id query parameter and returns the record', () => {
      let data: unknown;
      service.getMedicineTypeById('guid-1').subscribe((r) => (data = r.data));

      const req = http.expectOne((r) => r.url === APIPaths.getMedicineTypeById);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('Id')).toBe('guid-1');
      req.flush({ success: true, message: '', data: { typeName: 'Syrup', medicinePotency: ['5 ml'] } });

      expect(data).toEqual({ typeName: 'Syrup', medicinePotency: ['5 ml'] });
      expect(fire).not.toHaveBeenCalled();
    });

    it('shows an error popup when the record is not found', () => {
      service.getMedicineTypeById('missing').subscribe();
      http
        .expectOne((r) => r.url === APIPaths.getMedicineTypeById)
        .flush({ success: false, message: 'MedicineType not found', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'MedicineType not found', icon: 'error' }));
    });
  });

  describe('addEditMedicineType', () => {
    it('posts the model (trimmed) and shows the success message', () => {
      let success: boolean | undefined;
      service
        .addEditMedicineType({ medicineTypeId: 'x', typeName: ' Syrup ', medicinePotency: ['5 ml'] })
        .subscribe((r) => (success = r.success));

      const req = http.expectOne(APIPaths.addEditmedicineType);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ medicineTypeId: 'x', typeName: 'Syrup', medicinePotency: ['5 ml'] });
      req.flush({ success: true, message: 'Saved', data: null });

      expect(success).toBeTrue();
      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Saved', icon: 'success' }));
    });

    it('shows one error popup when the server refuses (e.g. duplicate name)', () => {
      let success: boolean | undefined;
      service.addEditMedicineType({ typeName: 'Syrup', medicinePotency: [] }).subscribe((r) => (success = r.success));
      http.expectOne(APIPaths.addEditmedicineType).flush({ success: false, message: 'Already exists', data: null });

      expect(success).toBeFalse();
      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Already exists', icon: 'error' }));
    });
  });
});
