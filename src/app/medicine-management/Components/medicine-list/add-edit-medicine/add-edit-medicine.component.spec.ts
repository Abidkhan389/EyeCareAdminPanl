import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from '../../../../../testing/app-testing';
import { AddEditMedicineComponent, AddEditMedicineDialogData } from './add-edit-medicine.component';

const detail = {
  medicineName: 'Panadol',
  medicineTypeId: 't1',
  medicineTypePotencyId: 'p1',
  expiryDate: '2030-01-15T00:00:00',
};
const types = [
  { medicineTypeId: 't1', medicineTypeName: 'Tablet' },
  { medicineTypeId: 't2', medicineTypeName: 'Syrup' },
];
const potencies = [{ medicineTypePotencyId: 'p1', medicineTypeId: 't1', potency: '500mg' }];

describe('AddEditMedicineComponent', () => {
  let component: AddEditMedicineComponent;
  let fixture: ComponentFixture<AddEditMedicineComponent>;
  let http: HttpTestingController;
  let dialogRef: MatDialogRef<AddEditMedicineComponent>;

  async function create(data: AddEditMedicineDialogData) {
    await TestBed.configureTestingModule({
      imports: [AddEditMedicineComponent],
      providers: [...provideAppTesting(data)],
    }).compileComponents();
    spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as SweetAlertResult);
    http = TestBed.inject(HttpTestingController);
    dialogRef = TestBed.inject(MatDialogRef);
    spyOn(dialogRef, 'close');
    fixture = TestBed.createComponent(AddEditMedicineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  const answerTypes = () =>
    http.expectOne(APIPaths.getMedicineTypesList).flush({ success: true, message: '', data: types });
  const answerById = () =>
    http.expectOne((r) => r.url === APIPaths.GetMedicineById).flush({ success: true, message: '', data: detail });
  const potencyRequest = () => http.match((r) => r.url === APIPaths.getMedicinePotencyByMedicineTypeId);
  const fillValid = () =>
    component.MedicinesForm.patchValue({
      medicineName: 'Panadol',
      medicineTypeId: 't1',
      medicineTypePotencyId: 'p1',
    });

  describe('creating', () => {
    beforeEach(async () => {
      await create({});
      answerTypes();
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('lists the medicine types in the drop-down data', () => {
      expect(component.medicineTypesList()).toEqual(types);
      expect(component.loading()).toBeFalse();
    });

    it('limits the medicine name to 30 characters, the same as the backend validator', () => {
      const name = component.MedicinesForm.controls.medicineName;
      name.setValue('A'.repeat(30));
      expect(name.errors).toBeNull();
      name.setValue('A'.repeat(31));
      expect(name.hasError('maxlength')).toBeTrue();
    });

    it('blocks saving until name, type and potency are filled', () => {
      expect(component.invalid()).toBeTrue();
      const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button.saveButton')!;
      expect(button.disabled).toBeTrue();
      expect(button.textContent).toContain('Create Medicine');
      fillValid();
      fixture.detectChanges();
      expect(component.invalid()).toBeFalse();
      expect(button.disabled).toBeFalse();
      potencyRequest();
    });

    it('choosing a type loads that type\'s potencies', () => {
      component.MedicinesForm.controls.medicineTypeId.setValue('t2');
      const [req] = potencyRequest();
      expect(req.request.params.get('Id')).toBe('t2');
      req.flush({ success: true, message: '', data: potencies });
      expect(component.medicinePotencyList()).toEqual(potencies);
    });

    it('clearing the type does not ask for potencies', () => {
      component.MedicinesForm.controls.medicineTypeId.setValue(null);
      expect(potencyRequest().length).toBe(0);
    });

    it('saves the form as a new medicine and closes the dialog with true', () => {
      fillValid();
      potencyRequest();
      component.AddEdit();
      const req = http.expectOne(APIPaths.AddEditmedicine);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.id).toBeUndefined();
      expect(req.request.body).toEqual(
        jasmine.objectContaining({ medicineName: 'Panadol', medicineTypeId: 't1', medicineTypePotencyId: 'p1' }),
      );
      req.flush({ success: true, message: 'Saved', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('keeps the dialog open when the server refuses the save', () => {
      fillValid();
      potencyRequest();
      component.AddEdit();
      http.expectOne(APIPaths.AddEditmedicine).flush({ success: false, message: 'Duplicate', data: null });
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('Cancel closes the dialog without a result', () => {
      component.closeClick();
      expect(dialogRef.close).toHaveBeenCalledWith();
    });
  });

  describe('editing', () => {
    beforeEach(async () => {
      await create({ MedicineId: 'm1' });
      answerTypes();
      answerById();
      fixture.detectChanges();
    });

    it('asks for the medicine and fills the form with it', () => {
      expect(component.MedicinesForm.getRawValue()).toEqual(
        jasmine.objectContaining({ medicineName: 'Panadol', medicineTypeId: 't1', medicineTypePotencyId: 'p1' }),
      );
      expect(component.invalid()).toBeFalse();
      const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button.saveButton')!;
      expect(button.textContent).toContain('Update Medicine');
      potencyRequest();
    });

    it('also loads the potencies of the medicine\'s type', () => {
      const [req] = potencyRequest();
      expect(req.request.params.get('Id')).toBe('t1');
    });

    it('saves with the medicine id', () => {
      potencyRequest();
      component.AddEdit();
      const req = http.expectOne(APIPaths.AddEditmedicine);
      expect(req.request.body.id).toBe('m1');
      req.flush({ success: true, message: 'Saved', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });
  });

  describe('read-only', () => {
    it('disables the whole form once the medicine is loaded', async () => {
      await create({ MedicineId: 'm1', IsReadOnly: true });
      answerTypes();
      answerById();
      potencyRequest();
      expect(component.MedicinesForm.disabled).toBeTrue();
    });
  });
});
