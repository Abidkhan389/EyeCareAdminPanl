import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { SaveDoctorMedicineRequest } from '../../../models/doctor-medicine.models';
import { MedicinesService } from '../../../Services/medicines.service';

/** What the medicine list passes in: the medicine whose doctors are managed. */
export interface MedicineDoctorDialogData {
  MedicineId: string;
  MedicineName: string;
}

type DoctorRowGroup = FormGroup<{ doctorId: FormControl<string | null> }>;

@Component({
  selector: 'app-medicine-doctor-management',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './medicine-doctor-management.component.html',
  styleUrl: './medicine-doctor-management.component.scss',
})
export class MedicineDoctorManagementComponent implements OnInit {
  private readonly medicineService = inject(MedicinesService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject<MatDialogRef<MedicineDoctorManagementComponent, boolean>>(MatDialogRef);
  readonly data = inject<MedicineDoctorDialogData>(MAT_DIALOG_DATA);

  readonly MedicinesDoctorForm = this.fb.group({
    medicineId: this.fb.control<string | null>(null),
    doctorIds: this.fb.array<DoctorRowGroup>([]),
  });
  /** The doctor picker above the rows; its chosen ids are moved into the rows by "Add". */
  readonly doctorControl = new FormControl<string[]>([], { nonNullable: true });
  private readonly pickedDoctors = toSignal(this.doctorControl.valueChanges, { initialValue: this.doctorControl.value });
  readonly noDoctorPicked = computed(() => this.pickedDoctors().length === 0);
  private readonly status = toSignal(this.MedicinesDoctorForm.statusChanges, {
    initialValue: this.MedicinesDoctorForm.status,
  });
  readonly invalid = computed(() => this.status() === 'INVALID');

  readonly inEditMode = signal(false);
  readonly loading = signal(false);
  readonly arrayDefine = signal(false);
  readonly doctorList = signal<IdoctorDto[]>([]);
  /** Mirror of the form array's controls (the array itself is mutated in place). */
  readonly doctorRows = signal<DoctorRowGroup[]>([]);
  private doctorIdsList: string[] = [];

  get doctorIds() {
    return this.MedicinesDoctorForm.controls.doctorIds;
  }

  ngOnInit(): void {
    if (this.data.MedicineId) {
      this.getDoctorMedicineById();
    }
    this.getAllDoctors();
  }

  getDoctorMedicineById(): void {
    this.medicineService
      .getDoctorMedicineMapping(this.data.MedicineId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (!response.success) return;
          const mapping = response.data;
          if (mapping.doctorIds != null) {
            mapping.doctorIds.forEach((pair) => this.doctorIds.push(this.createDoctorMedicineGroup(pair.doctorId)));
            this.MedicinesDoctorForm.patchValue({ medicineId: mapping.medicineId });
            this.inEditMode.set(true);
          }
          this.syncRows();
          this.arrayDefine.set(true);
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  createDoctorMedicineGroup(doctorId: string | null): DoctorRowGroup {
    return this.fb.group({
      doctorId: this.fb.control<string | null>(doctorId, Validators.required),
    });
  }

  removeDoctorMedicinePair(index: number): void {
    this.doctorIds.removeAt(index);
    this.syncRows();
  }

  /** Remembers every doctor ticked in the picker until "Add" moves them into the rows. */
  onDoctorSelectionChange(event: MatSelectChange): void {
    (event.value as string[]).forEach((doctorId) => {
      if (!this.doctorIdsList.includes(doctorId)) {
        this.doctorIdsList.push(doctorId);
      }
    });
  }

  AddEdit(): void {
    this.loading.set(true);
    const model: SaveDoctorMedicineRequest = {
      medicineId: this.data.MedicineId,
      doctorIds: this.doctorIds.getRawValue().map((row) => ({ doctorId: row.doctorId ?? '' })),
    };
    this.medicineService.addEditDoctorMedicines(model).subscribe({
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

  closeClick(): void {
    this.dialogRef.close();
  }

  getAllDoctors(): void {
    this.loading.set(true);
    this.medicineService
      .getAllDoctors()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.doctorList.set(response.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Moves the doctors ticked in the picker into the rows (skipping ones already there). */
  AddDoctos(): void {
    this.doctorIdsList.forEach((doctorId) => {
      const exists = this.doctorIds.controls.some((control) => control.value.doctorId === doctorId);
      if (!exists) {
        this.doctorIds.push(this.createDoctorMedicineGroup(doctorId));
      }
    });
    this.doctorIdsList = [];
    this.doctorControl.setValue([]);
    this.syncRows();
    this.arrayDefine.set(this.doctorIds.length > 0);
  }

  getDoctorName(doctorId: string | null): string | undefined {
    return this.doctorList().find((doctor) => doctor.id === doctorId)?.userName;
  }

  private syncRows(): void {
    this.doctorRows.set([...this.doctorIds.controls]);
  }
}
