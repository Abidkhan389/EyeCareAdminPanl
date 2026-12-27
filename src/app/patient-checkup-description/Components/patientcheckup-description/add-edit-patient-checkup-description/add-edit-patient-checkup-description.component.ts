import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { MedicinesService } from 'src/app/medicine-management/Services/medicines.service';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import {
  DoctorMedicineOption,
  MedicinePotencyOption,
  PatientCheckupDetail,
  PatientCheckupDialogData,
  PrescriptionMedicine,
  SavePatientDescriptionRequest,
} from '../../../models/patient-checkup-description.models';
import { PatientCheckUpDescriptionService } from '../../../Services/patient-check-up-description.service';

/** One medicine row of the prescription form. */
function createMedicineForm(fb: NonNullableFormBuilder) {
  return fb.group({
    id: fb.control<string | null>(null),
    medicineId: fb.control<string | null>(null, Validators.compose([Validators.required])),
    potencyId: fb.control<string | null>(null, Validators.compose([Validators.required])),
    durationInDays: fb.control<number | null>(null, Validators.compose([Validators.required])),
    morning: fb.control(false),
    afternoon: fb.control(false),
    evening: fb.control(false),
    night: fb.control(false),
    repeatEveryHours: fb.control(false),
    repeatEveryTwoHours: fb.control(false),
  });
}
type MedicineForm = ReturnType<typeof createMedicineForm>;

@Component({
  selector: 'app-add-edit-patient-checkup-description',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
  ],
  templateUrl: './add-edit-patient-checkup-description.component.html',
  styleUrl: './add-edit-patient-checkup-description.component.scss',
})
export class AddEditPatientCheckupDescriptionComponent implements OnInit {
  private readonly patientCheckUpDescriptionService = inject(PatientCheckUpDescriptionService);
  private readonly medicineService = inject(MedicinesService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AddEditPatientCheckupDescriptionComponent>);
  readonly data = inject<PatientCheckupDialogData>(MAT_DIALOG_DATA);

  readonly validationMessages = Messages.validation_messages;
  readonly monthDays: number[] = Array.from({ length: 60 }, (_, i) => i + 1);

  readonly loading = signal(false);
  readonly editCase = signal(false);
  readonly medicineList = signal<DoctorMedicineOption[]>([]);
  /** Potencies of the medicine chosen in each row (same index as the row). */
  readonly medicinePotencyListArray = signal<MedicinePotencyOption[][]>([]);
  /** The rows of the medicine table, as a signal so the OnPush template follows add/remove/load. */
  readonly medicineRows = signal<MedicineForm[]>([]);

  readonly MedicineOption = this.fb.array<MedicineForm>([]);
  readonly PatientDescriptionForm = this.fb.group({
    complaintOf: this.textField(),
    diagnosis: this.textField(),
    plan: this.textField(),
    medicine: this.MedicineOption,
    leftVision: this.eyeField(),
    rightVision: this.eyeField(),
    leftMG: this.eyeField(),
    rightMG: this.eyeField(),
    leftEOM: this.eyeField(),
    rightEom: this.eyeField(),
    leftOrtho: this.eyeField(),
    rightOrtho: this.eyeField(),
    leftTension: this.eyeField(),
    rightTension: this.eyeField(),
    leftAntSegment: this.eyeField(),
    rightAntSegment: this.eyeField(),
    leftDisc: this.eyeField(),
    rightDisc: this.eyeField(),
    leftMacula: this.eyeField(),
    rightMacula: this.eyeField(),
    leftPeriphery: this.eyeField(),
    rightPeriphery: this.eyeField(),
  });

  /** The form's status as a signal, so the OnPush template follows changes made by async code. */
  readonly formStatus = toSignal(this.PatientDescriptionForm.statusChanges, { initialValue: this.PatientDescriptionForm.status });

  ngOnInit(): void {
    if (this.data.patient) {
      this.editCase.set(false);
      this.getDoctorMedicine(this.data.patient.doctorId);
    }
    const prescription = this.data.prescriptionObj;
    if (prescription) {
      this.editCase.set(true);
      this.getDoctorMedicine(prescription.doctorId);
      this.GetPatiencheckupDescription(prescription.prescriptionId, (detail) => this.fillForm(detail));
    }
  }

  getDoctorMedicine(doctorId: string) {
    this.loading.set(true);
    this.medicineService
      .getAllDoctorMedicine({ doctorId })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result: { data: DoctorMedicineOption[] } | false) => {
          if (result) {
            this.medicineList.set(result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Fetch the potencies of the medicine chosen in row `index`. */
  OnMedicineChangeFetchPotency(medicineId: string, index: number) {
    this.medicineService
      .GetDoctorMedicinePotencyById({ medicineId })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result: { data: MedicinePotencyOption[] } | false) => {
          if (result) {
            this.setPotencies(index, result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Adds an empty medicine row. */
  addMedicine() {
    this.MedicineOption.push(createMedicineForm(this.fb));
    this.syncMedicineRows();
  }

  /** Remove the medicine row at `index` together with its potency list. */
  removeMedicine(index: number) {
    this.MedicineOption.removeAt(index);
    this.medicinePotencyListArray.update((lists) => lists.filter((_, i) => i !== index));
    this.syncMedicineRows();
  }

  GetPatiencheckupDescription(prescriptionId: string, callback: (detail: PatientCheckupDetail) => void) {
    this.loading.set(true);
    this.patientCheckUpDescriptionService
      .getPatientDescriptionById(prescriptionId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            callback(result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Saves the prescription (the server's message is shown by the service) and closes the dialog on success. */
  AddEdit() {
    if (this.PatientDescriptionForm.invalid) {
      this.PatientDescriptionForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const raw = this.PatientDescriptionForm.getRawValue();
    const prescription = this.data.prescriptionObj;
    const target = this.editCase() ? prescription : this.data.patient;
    const request: SavePatientDescriptionRequest = {
      ...raw,
      patientId: target?.patientId ?? '',
      doctorId: target?.doctorId ?? '',
    };
    if (this.editCase() && prescription) {
      request.id = prescription.prescriptionId;
    }

    this.patientCheckUpDescriptionService.addPatientDescription(request).subscribe({
      next: (response) => {
        if (response.success) {
          this.dialogRef.close(true);
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  /** Close the dialog */
  closeClick() {
    this.dialogRef.close();
  }

  private fillForm(detail: PatientCheckupDetail) {
    this.PatientDescriptionForm.patchValue({
      complaintOf: detail.complaint,
      diagnosis: detail.diagnosis,
      plan: detail.plan,
      leftVision: detail.leftVision,
      rightVision: detail.rightVision,
      leftMG: detail.leftMG,
      rightMG: detail.rightMG,
      leftEOM: detail.leftEOM,
      rightEom: detail.rightEOM,
      leftOrtho: detail.leftOrtho,
      rightOrtho: detail.rightOrtho,
      leftTension: detail.leftTension,
      rightTension: detail.rightTension,
      leftAntSegment: detail.leftAntSegment,
      rightAntSegment: detail.rightAntSegment,
      leftDisc: detail.leftDisc,
      rightDisc: detail.rightDisc,
      leftMacula: detail.leftMacula,
      rightMacula: detail.rightMacula,
      leftPeriphery: detail.leftPeriphery,
      rightPeriphery: detail.rightPeriphery,
    });

    this.MedicineOption.clear();
    this.medicinePotencyListArray.set([]);
    (detail.medicine ?? []).forEach((item, index) => {
      const medicineForm = createMedicineForm(this.fb);
      this.MedicineOption.push(medicineForm);
      this.loadSavedMedicine(medicineForm, item, index);
    });
    this.syncMedicineRows();
  }

  /** The row's potency options must exist before the saved potency can be selected, so patch after they load. */
  private loadSavedMedicine(medicineForm: MedicineForm, item: PrescriptionMedicine, index: number) {
    this.medicineService.GetDoctorMedicinePotencyById({ medicineId: item.medicineId }).subscribe((result: { data: MedicinePotencyOption[] } | false) => {
      if (result) {
        this.setPotencies(index, result.data);
        medicineForm.patchValue({
          ...item,
          morning: item.morning ?? false,
          afternoon: item.afternoon ?? false,
          evening: item.evening ?? false,
          night: item.night ?? false,
          repeatEveryHours: item.repeatEveryHours ?? false,
          repeatEveryTwoHours: item.repeatEveryTwoHours ?? false,
        });
      }
    });
  }

  private setPotencies(index: number, potencies: MedicinePotencyOption[]) {
    this.medicinePotencyListArray.update((lists) => {
      const copy = [...lists];
      copy[index] = potencies;
      return copy;
    });
  }

  private syncMedicineRows() {
    this.medicineRows.set([...this.MedicineOption.controls]);
  }

  private textField() {
    return this.fb.control<string | null>('', Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(1000), Validators.minLength(5)]));
  }

  private eyeField() {
    return this.fb.control<string | null>(null, Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.PatientEyeRegex)]));
  }
}
