import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { APIPaths } from '../../../_common/constant';
import { AddEditMedicineTypeDialogData, AddeditmecinetypeComponent } from './addeditmecinetype.component';

describe('AddeditmecinetypeComponent', () => {
  let http: HttpTestingController;
  let fire: jasmine.Spy;
  let dialogRef: { close: jasmine.Spy };

  const create = (data: AddEditMedicineTypeDialogData = {}) => {
    dialogRef = { close: jasmine.createSpy('close') };
    TestBed.configureTestingModule({
      imports: [AddeditmecinetypeComponent],
      providers: [...provideAppTesting(data), { provide: MatDialogRef, useValue: dialogRef }],
    });
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    const fixture = TestBed.createComponent(AddeditmecinetypeComponent);
    fixture.detectChanges();
    return fixture;
  };
  const submitButton = (f: ComponentFixture<AddeditmecinetypeComponent>) =>
    f.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement;
  const chipTexts = (f: ComponentFixture<AddeditmecinetypeComponent>) =>
    Array.from(f.nativeElement.querySelectorAll('mat-chip-row')).map((c) => (c as HTMLElement).textContent?.replace('cancel', '').trim());

  afterEach(() => http.verify());

  describe('creating', () => {
    let fixture: ComponentFixture<AddeditmecinetypeComponent>;
    let component: AddeditmecinetypeComponent;
    beforeEach(() => {
      fixture = create();
      component = fixture.componentInstance;
    });

    it('should create and show the create button, disabled while the name is empty', () => {
      expect(component).toBeTruthy();
      expect(submitButton(fixture).textContent).toContain('Create MedicineType');
      expect(submitButton(fixture).disabled).toBeTrue();
      http.expectNone(APIPaths.getMedicineTypeById);
    });

    it('limits the type name to 50 characters, the same as the backend validator', () => {
      const name = component.MedicineTypeForm.controls.typeName;
      name.setValue('A'.repeat(50));
      expect(name.errors).toBeNull();
      name.setValue('A'.repeat(51));
      expect(name.hasError('maxlength')).toBeTrue();
    });

    it('enables the button once the name is valid and blocks it again when it is too long', () => {
      component.MedicineTypeForm.controls.typeName.setValue('Tablet');
      fixture.detectChanges();
      expect(submitButton(fixture).disabled).toBeFalse();

      component.MedicineTypeForm.controls.typeName.setValue('A'.repeat(51));
      fixture.detectChanges();
      expect(submitButton(fixture).disabled).toBeTrue();
    });

    it('shows the required message after the name was touched and left empty', () => {
      const name = component.MedicineTypeForm.controls.typeName;
      name.markAsTouched();
      name.updateValueAndValidity();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Type Name is required');
    });

    it('adds a trimmed chip per potency, ignores blanks and clears the input', () => {
      const input = document.createElement('input');
      input.value = ' 5 mg ';
      component.addmedicinePotency({ value: ' 5 mg ', input } as never);
      component.addmedicinePotency({ value: '   ', input } as never);
      fixture.detectChanges();

      expect(component.medicinePotency.value).toEqual(['5 mg']);
      expect(chipTexts(fixture)).toEqual(['5 mg']);
      expect(input.value).toBe('');
    });

    it('removes and edits chips', () => {
      ['5 mg', '10 mg'].forEach((value) => component.addmedicinePotency({ value } as never));
      component.editmedicinePotency(1, { value: ' 20 mg ' } as never);
      component.editmedicinePotency(0, { value: '  ' } as never);
      expect(component.medicinePotency.value).toEqual(['5 mg', '20 mg']);

      component.removemedicinePotency(0);
      fixture.detectChanges();
      expect(component.medicinePotency.value).toEqual(['20 mg']);
      expect(chipTexts(fixture)).toEqual(['20 mg']);
    });

    it('saves the name and the potencies, shows the message once and closes with true', () => {
      component.MedicineTypeForm.controls.typeName.setValue('Tablet');
      component.addmedicinePotency({ value: '5 mg' } as never);
      fixture.detectChanges();

      submitButton(fixture).click();

      const req = http.expectOne(APIPaths.addEditmedicineType);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ typeName: 'Tablet', medicinePotency: ['5 mg'] });
      expect(component.loading()).toBeTrue();
      req.flush({ success: true, message: 'Saved', data: null });

      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Saved', icon: 'success' }));
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('stays open, shows the error and stops the spinner when the server refuses', () => {
      component.MedicineTypeForm.controls.typeName.setValue('Tablet');
      component.AddEdit();
      http.expectOne(APIPaths.addEditmedicineType).flush({ success: false, message: 'Already exists', data: null });

      expect(fire).toHaveBeenCalledTimes(1);
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Already exists', icon: 'error' }));
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('stops the spinner when the save request fails', () => {
      component.MedicineTypeForm.controls.typeName.setValue('Tablet');
      component.AddEdit();
      http.expectOne(APIPaths.addEditmedicineType).flush('x', { status: 500, statusText: 'Server Error' });
      expect(component.loading()).toBeFalse();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('Cancel closes the dialog without a result', () => {
      const cancel = fixture.nativeElement.querySelector('.closeButtonMargin') as HTMLButtonElement;
      cancel.click();
      expect(dialogRef.close).toHaveBeenCalledWith();
    });
  });

  describe('editing', () => {
    const answer = (over: object = {}) =>
      http
        .expectOne((r) => r.url === APIPaths.getMedicineTypeById)
        .flush({ success: true, message: '', data: { typeName: 'Syrup', medicinePotency: ['5 ml', '10 ml'], ...over } });

    it('loads the record by id and fills in the name and the potency chips', () => {
      const fixture = create({ MedicineTypeId: 'id-9' });
      const req = http.expectOne((r) => r.url === APIPaths.getMedicineTypeById);
      expect(req.request.params.get('Id')).toBe('id-9');
      expect(fixture.componentInstance.loading()).toBeTrue();
      req.flush({ success: true, message: '', data: { typeName: 'Syrup', medicinePotency: ['5 ml', '10 ml'] } });
      fixture.detectChanges();

      expect(fixture.componentInstance.loading()).toBeFalse();
      expect(fixture.componentInstance.MedicineTypeForm.controls.typeName.value).toBe('Syrup');
      expect(chipTexts(fixture)).toEqual(['5 ml', '10 ml']);
      expect(submitButton(fixture).textContent).toContain('Update MedicineType');
      expect(submitButton(fixture).disabled).toBeFalse();
    });

    it('sends the medicineTypeId together with the changes when saving', () => {
      const fixture = create({ MedicineTypeId: 'id-9' });
      answer();
      fixture.componentInstance.removemedicinePotency(0);
      fixture.componentInstance.AddEdit();

      const req = http.expectOne(APIPaths.addEditmedicineType);
      expect(req.request.body).toEqual({ medicineTypeId: 'id-9', typeName: 'Syrup', medicinePotency: ['10 ml'] });
      req.flush({ success: true, message: 'Updated', data: null });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('copes with a record that has no potencies', () => {
      const fixture = create({ MedicineTypeId: 'id-9' });
      answer({ medicinePotency: null });
      expect(fixture.componentInstance.medicinePotency.length).toBe(0);
    });

    it('disables the whole form in read-only mode', () => {
      const fixture = create({ MedicineTypeId: 'id-9', IsReadOnly: true });
      answer();
      expect(fixture.componentInstance.MedicineTypeForm.disabled).toBeTrue();
    });

    it('shows the error popup and keeps the form empty when the record is missing', () => {
      const fixture = create({ MedicineTypeId: 'gone' });
      http
        .expectOne((r) => r.url === APIPaths.getMedicineTypeById)
        .flush({ success: false, message: 'MedicineType not found', data: null });

      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'MedicineType not found', icon: 'error' }));
      expect(fixture.componentInstance.MedicineTypeForm.controls.typeName.value).toBe('');
      expect(fixture.componentInstance.loading()).toBeFalse();
    });

    it('shows "Internal Server Error" when loading fails', () => {
      const fixture = create({ MedicineTypeId: 'id-9' });
      http.expectOne((r) => r.url === APIPaths.getMedicineTypeById).flush('x', { status: 500, statusText: 'Server Error' });
      expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
      expect(fixture.componentInstance.loading()).toBeFalse();
    });
  });
});
