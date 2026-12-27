import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { provideAppTesting } from '../../../../../testing/app-testing';
import { MedicineDoctorManagementComponent } from './medicine-doctor-management.component';

const doctors = [
  { id: 'd1', userName: 'Dr Ali', fee: 1000 },
  { id: 'd2', userName: 'Dr Sara', fee: 1500 },
];

describe('MedicineDoctorManagementComponent', () => {
  let component: MedicineDoctorManagementComponent;
  let fixture: ComponentFixture<MedicineDoctorManagementComponent>;
  let http: HttpTestingController;
  let dialogRef: MatDialogRef<MedicineDoctorManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineDoctorManagementComponent],
      providers: [...provideAppTesting({ MedicineId: 'm1', MedicineName: 'Panadol' })],
    }).compileComponents();
    spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as SweetAlertResult);
    http = TestBed.inject(HttpTestingController);
    dialogRef = TestBed.inject(MatDialogRef);
    spyOn(dialogRef, 'close');
    fixture = TestBed.createComponent(MedicineDoctorManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const answerDoctors = () =>
    http.expectOne(APIPaths.getAllDoctors).flush({ success: true, message: '', data: doctors });
  const answerMapping = (doctorIds: { doctorId: string }[] | null) =>
    http
      .expectOne((r) => r.url === APIPaths.getDoctorMedicineMappingList)
      .flush({ success: true, message: '', data: { medicineId: 'm1', doctorIds } });
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const pick = (ids: string[]) => {
    component.doctorControl.setValue(ids);
    component.onDoctorSelectionChange({ value: ids } as never);
  };

  it('should create', () => {
    answerDoctors();
    answerMapping(null);
    expect(component).toBeTruthy();
  });

  it('loads the doctors and the existing mapping of the medicine', () => {
    const mapping = http.expectOne((r) => r.url === APIPaths.getDoctorMedicineMappingList);
    expect(mapping.request.params.get('medicineId')).toBe('m1');
    mapping.flush({ success: true, message: '', data: { medicineId: 'm1', doctorIds: [{ doctorId: 'd1' }] } });
    answerDoctors();
    fixture.detectChanges();
    expect(component.inEditMode()).toBeTrue();
    expect(component.doctorRows().length).toBe(1);
    expect(text()).toContain('Update Doctor Medicine Mapping');
    expect(text()).toContain('Dr Ali');
    expect(text()).toContain('Panadol');
  });

  it('is in create mode when no doctor is mapped yet', () => {
    answerDoctors();
    answerMapping(null);
    fixture.detectChanges();
    expect(component.inEditMode()).toBeFalse();
    expect(text()).toContain('Create Doctor Medicine Mapping');
    expect(component.doctorRows().length).toBe(0);
  });

  it('Add stays disabled until a doctor is picked, then moves the picked doctors into the rows', () => {
    answerDoctors();
    answerMapping(null);
    fixture.detectChanges();
    const add = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Add',
    )!;
    expect(add.disabled).toBeTrue();

    pick(['d1', 'd2']);
    fixture.detectChanges();
    expect(add.disabled).toBeFalse();

    component.AddDoctos();
    fixture.detectChanges();
    expect(component.doctorRows().length).toBe(2);
    expect(text()).toContain('Dr Ali');
    expect(text()).toContain('Dr Sara');
    expect(add.disabled).toBeTrue();
  });

  it('does not add a doctor twice', () => {
    answerDoctors();
    answerMapping([{ doctorId: 'd1' }]);
    pick(['d1', 'd2']);
    component.AddDoctos();
    expect(component.doctorRows().map((g) => g.controls.doctorId.value)).toEqual(['d1', 'd2']);
  });

  it('removes a row', () => {
    answerDoctors();
    answerMapping([{ doctorId: 'd1' }, { doctorId: 'd2' }]);
    fixture.detectChanges();
    component.removeDoctorMedicinePair(0);
    fixture.detectChanges();
    expect(component.doctorRows().map((g) => g.controls.doctorId.value)).toEqual(['d2']);
    expect(text()).not.toContain('Dr Ali');
  });

  it('shows "No Doctor Found" for a doctor that is not in the list', () => {
    answerDoctors();
    answerMapping([{ doctorId: 'gone' }]);
    fixture.detectChanges();
    expect(text()).toContain('No Doctor Found');
  });

  it('saves the medicine with its doctors and closes the dialog with true', () => {
    answerDoctors();
    answerMapping([{ doctorId: 'd1' }]);
    pick(['d2']);
    component.AddDoctos();
    component.AddEdit();
    const req = http.expectOne(APIPaths.createDoctorMedicineMapping);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ medicineId: 'm1', doctorIds: [{ doctorId: 'd1' }, { doctorId: 'd2' }] });
    req.flush({ success: true, message: 'Saved', data: null });
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('keeps the dialog open when the save is refused', () => {
    answerDoctors();
    answerMapping(null);
    component.AddEdit();
    http.expectOne(APIPaths.createDoctorMedicineMapping).flush({ success: false, message: 'No', data: null });
    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalse();
  });

  it('Cancel closes the dialog without a result', () => {
    answerDoctors();
    answerMapping(null);
    component.closeClick();
    expect(dialogRef.close).toHaveBeenCalledWith();
  });
});
