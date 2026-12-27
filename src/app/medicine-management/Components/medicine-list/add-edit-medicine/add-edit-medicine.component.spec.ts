import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { AddEditMedicineComponent } from './add-edit-medicine.component';

describe('AddEditMedicineComponent', () => {
  let component: AddEditMedicineComponent;
  let fixture: ComponentFixture<AddEditMedicineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditMedicineComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddEditMedicineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('limits the medicine name to 30 characters, the same as the backend validator', () => {
    const name = component.MedicinesForm.get('medicineName')!;
    name.setValue('A'.repeat(30));
    expect(name.errors).toBeNull();
    name.setValue('A'.repeat(31));
    expect(name.hasError('maxlength')).toBeTrue();
  });
});
