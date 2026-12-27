import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { APIPaths } from 'src/app/_common/constant';
import { matDialogRefStub, provideAppTesting } from '../../../../../testing/app-testing';
import { PatientCheckupDialogData } from '../../../models/patient-checkup-description.models';
import { PatientCheckupPaths } from '../../../Services/patient-check-up-description.service';
import { AddEditPatientCheckupDescriptionComponent } from './add-edit-patient-checkup-description.component';

const medicines = [
  { medicineId: 'm1', medicineName: 'Panadol' },
  { medicineId: 'm2', medicineName: 'Eye drops' },
];
const potencies = [
  { potencyId: 'po1', potency: '500mg' },
  { potencyId: 'po2', potency: '1g' },
];
const detail = {
  prescriptionId: 'rx1',
  patientId: 'p1',
  doctorId: 'd1',
  status: 1,
  complaint: 'Blurred vision',
  diagnosis: 'Dry eye',
  plan: 'Eye drops twice a day',
  createdAt: '2030-01-07T00:00:00',
  leftVision: '6/6',
  rightVision: '6/9',
  leftMG: null, rightMG: null,
  leftEOM: 'Full',
  rightEOM: 'Restricted',
  leftOrtho: null, rightOrtho: null, leftTension: null, rightTension: null,
  leftAntSegment: null, rightAntSegment: null, leftDisc: null, rightDisc: null,
  leftMacula: null, rightMacula: null, leftPeriphery: null, rightPeriphery: null,
  medicine: [
    {
      id: 'row1', medicineId: 'm1', potencyId: 'po2', durationInDays: 5,
      morning: true, afternoon: null, evening: false, night: true, repeatEveryHours: null, repeatEveryTwoHours: false,
    },
  ],
};

describe('AddEditPatientCheckupDescriptionComponent', () => {
  let component: AddEditPatientCheckupDescriptionComponent;
  let fixture: ComponentFixture<AddEditPatientCheckupDescriptionComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;
  let close: jasmine.Spy;

  const medicinesFor = (doctorId: string) => http.expectOne((r) => r.url === APIPaths.getAllDoctorMedicine && r.body.doctorId === doctorId);
  const potencyFor = (medicineId: string) => http.expectOne((r) => r.url === APIPaths.getDoctorMedicinePotencyById && r.body.medicineId === medicineId);
  const rows = () => fixture.nativeElement.querySelectorAll('tbody tr') as NodeListOf<HTMLElement>;
  const saveButton = () => fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;

  function create(data: PatientCheckupDialogData) {
    TestBed.configureTestingModule({
      imports: [AddEditPatientCheckupDescriptionComponent],
      providers: [...provideAppTesting(data)],
    });
    fixture = TestBed.createComponent(AddEditPatientCheckupDescriptionComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  }

  /** A waiting patient of doctor d1, with the doctor's medicines loaded. */
  function createNew() {
    create({ patient: { patientId: 'p1', doctorId: 'd1' } });
    medicinesFor('d1').flush({ success: true, message: '', data: medicines });
    fixture.detectChanges();
  }

  /** A saved prescription, fully loaded. */
  function createEdit() {
    create({ prescriptionObj: { prescriptionId: 'rx1', patientId: 'p1', doctorId: 'd1' } });
    medicinesFor('d1').flush({ success: true, message: '', data: medicines });
    const byId = http.expectOne(PatientCheckupPaths.getById);
    expect(byId.request.body).toEqual({ id: 'rx1' });
    byId.flush({ success: true, message: '', data: detail });
    potencyFor('m1').flush({ success: true, message: '', data: potencies });
    fixture.detectChanges();
  }

  beforeEach(() => {
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    close = spyOn(matDialogRefStub, 'close');
  });
  afterEach(() => http.verify());

  it('should create', () => {
    createNew();
    expect(component).toBeTruthy();
  });

  describe('writing a prescription for a waiting patient', () => {
    beforeEach(() => createNew());

    it('loads the medicines of the patient\'s doctor and uses the "Create" wording', () => {
      expect(component.medicineList()).toEqual(medicines);
      expect(component.editCase()).toBeFalse();
      expect(saveButton().textContent).toContain('Create Prescription');
      expect(component.loading()).toBeFalse();
    });

    it('adds and removes medicine rows', () => {
      expect(rows().length).toBe(0);
      (fixture.nativeElement.querySelector('button[title="Add New"]') as HTMLButtonElement).click();
      component.addMedicine();
      fixture.detectChanges();
      expect(rows().length).toBe(2);
      component.removeMedicine(0);
      fixture.detectChanges();
      expect(rows().length).toBe(1);
    });

    it('does not save an empty medicine row: the row needs a medicine, a potency and the days', () => {
      component.addMedicine();
      fixture.detectChanges();
      expect(saveButton().disabled).toBeTrue();
      component.AddEdit();
      http.expectNone(PatientCheckupPaths.add);
      expect(component.MedicineOption.controls[0].controls.medicineId.touched).toBeTrue();
      expect(close).not.toHaveBeenCalled();
    });

    it('fetches the potencies of the chosen medicine for that row', () => {
      component.addMedicine();
      component.MedicineOption.controls[0].controls.medicineId.setValue('m2');
      component.OnMedicineChangeFetchPotency('m2', 0);
      potencyFor('m2').flush({ success: true, message: '', data: potencies });
      fixture.detectChanges();
      expect(component.medicinePotencyListArray()[0]).toEqual(potencies);
    });

    it('keeps the potency lists aligned with their rows when a row is removed', () => {
      component.addMedicine();
      component.addMedicine();
      component.OnMedicineChangeFetchPotency('m1', 0);
      potencyFor('m1').flush({ success: true, message: '', data: [potencies[0]] });
      component.OnMedicineChangeFetchPotency('m2', 1);
      potencyFor('m2').flush({ success: true, message: '', data: [potencies[1]] });
      component.removeMedicine(0);
      expect(component.medicinePotencyListArray()).toEqual([[potencies[1]]]);
      expect(component.medicineRows().length).toBe(1);
    });

    it('saves the form, the medicine rows and the patient/doctor ids, shows the message and closes with true', () => {
      component.addMedicine();
      component.MedicineOption.controls[0].patchValue({ medicineId: 'm1', potencyId: 'po1', durationInDays: 7, morning: true, night: true });
      component.PatientDescriptionForm.patchValue({ complaintOf: 'Blurred vision', diagnosis: 'Dry eye', leftVision: '6/6', rightEom: 'Full' });
      fixture.detectChanges();
      expect(saveButton().disabled).toBeFalse();

      component.AddEdit();
      expect(component.loading()).toBeTrue();
      const req = http.expectOne(PatientCheckupPaths.add);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(jasmine.objectContaining({
        patientId: 'p1',
        doctorId: 'd1',
        complaintOf: 'Blurred vision',
        diagnosis: 'Dry eye',
        leftVision: '6/6',
        rightEom: 'Full',
        medicine: [{
          id: null, medicineId: 'm1', potencyId: 'po1', durationInDays: 7,
          morning: true, afternoon: false, evening: false, night: true, repeatEveryHours: false, repeatEveryTwoHours: false,
        }],
      }));
      expect(req.request.body.id).toBeUndefined();
      req.flush({ success: true, message: 'Prescription saved', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Prescription saved' }));
      expect(close).toHaveBeenCalledWith(true);
    });

    it('shows the server message and stays open when the server refuses', () => {
      component.AddEdit();
      http.expectOne(PatientCheckupPaths.add).flush({ success: false, message: 'At least one medicine must be provided.', data: null });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'At least one medicine must be provided.' }));
      expect(close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('stays open and stops the spinner when the request fails', () => {
      component.AddEdit();
      http.expectOne(PatientCheckupPaths.add).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(close).not.toHaveBeenCalled();
      expect(component.loading()).toBeFalse();
    });

    it('checks the eye fields and the text fields', () => {
      const form = component.PatientDescriptionForm.controls;
      form.leftVision.setValue('  ');
      expect(form.leftVision.invalid).toBeTrue();
      form.leftVision.setValue('6/6');
      expect(form.leftVision.valid).toBeTrue();
      form.plan.setValue('abc');
      expect(form.plan.hasError('minlength')).toBeTrue();
      form.plan.setValue('Eye drops');
      expect(form.plan.valid).toBeTrue();
    });

    it('Cancel closes without a result', () => {
      component.closeClick();
      expect(close).toHaveBeenCalledWith();
    });
  });

  describe('editing a saved prescription', () => {
    beforeEach(() => createEdit());

    it('uses the "Update" wording', () => {
      expect(component.editCase()).toBeTrue();
      expect(saveButton().textContent).toContain('Update Prescription');
    });

    it('fills the text fields, both EOM sides and the complaint from the saved prescription', () => {
      expect(component.PatientDescriptionForm.getRawValue()).toEqual(jasmine.objectContaining({
        complaintOf: 'Blurred vision',
        diagnosis: 'Dry eye',
        plan: 'Eye drops twice a day',
        leftVision: '6/6',
        rightVision: '6/9',
        leftEOM: 'Full',
        rightEom: 'Restricted',
      }));
    });

    it('shows the saved medicine row with its potencies once they are loaded', () => {
      expect(rows().length).toBe(1);
      expect(component.medicinePotencyListArray()[0]).toEqual(potencies);
      expect(component.MedicineOption.controls[0].getRawValue()).toEqual({
        id: 'row1', medicineId: 'm1', potencyId: 'po2', durationInDays: 5,
        morning: true, afternoon: false, evening: false, night: true, repeatEveryHours: false, repeatEveryTwoHours: false,
      });
      expect(saveButton().disabled).toBeFalse();
    });

    it('saves with the prescription id, patient and doctor of the saved prescription', () => {
      component.AddEdit();
      const req = http.expectOne(PatientCheckupPaths.add);
      expect(req.request.body).toEqual(jasmine.objectContaining({ id: 'rx1', patientId: 'p1', doctorId: 'd1', complaintOf: 'Blurred vision', rightEom: 'Restricted' }));
      expect(req.request.body.medicine[0]).toEqual(jasmine.objectContaining({ id: 'row1', medicineId: 'm1', potencyId: 'po2' }));
      req.flush({ success: true, message: 'Updated', data: null });
      expect(close).toHaveBeenCalledWith(true);
    });
  });

  describe('when loading fails', () => {
    it('shows "Internal Server Error" when the doctor medicines cannot be loaded', () => {
      create({ patient: { patientId: 'p1', doctorId: 'd1' } });
      medicinesFor('d1').flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
      expect(component.loading()).toBeFalse();
    });

    it('shows "Internal Server Error" when the saved prescription cannot be loaded', () => {
      create({ prescriptionObj: { prescriptionId: 'rx1', patientId: 'p1', doctorId: 'd1' } });
      medicinesFor('d1').flush({ success: true, message: '', data: [] });
      http.expectOne(PatientCheckupPaths.getById).flush('boom', { status: 500, statusText: 'Server Error' });
      expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
    });
  });
});
