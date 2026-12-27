import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { MedicinePotencyOption, MedicineTypeOption, SaveMedicineRequest } from '../../../models/medicine.models';
import { MedicinesService } from '../../../Services/medicines.service';

/** What the medicine list passes in: the medicine to edit (none = create) and a view-only switch. */
export interface AddEditMedicineDialogData {
  MedicineId?: string;
  IsReadOnly?: boolean;
}

@Component({
  selector: 'app-add-edit-medicine',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './add-edit-medicine.component.html',
  styleUrl: './add-edit-medicine.component.scss',
})
export class AddEditMedicineComponent implements OnInit {
  private readonly medicineService = inject(MedicinesService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject<MatDialogRef<AddEditMedicineComponent, boolean>>(MatDialogRef);
  private readonly destroyRef = inject(DestroyRef);
  readonly data = inject<AddEditMedicineDialogData>(MAT_DIALOG_DATA);

  readonly MedicinesForm = this.fb.group({
    medicineName: this.fb.control('', [
        NoWhitespaceValidator,
        Validators.required,
        Validators.pattern(Patterns.titleRegex),
        Validators.maxLength(30),
    ]),
    expiryDate: this.fb.control<Date | string>(new Date(), Validators.required),
    medicineTypeId: this.fb.control<string | null>(null, Validators.required),
    medicineTypePotencyId: this.fb.control<string | null>(null, Validators.required),
  });
  /** The form's validity as a signal: it also changes when data arrives from the server. */
  private readonly status = toSignal(this.MedicinesForm.statusChanges, { initialValue: this.MedicinesForm.status });
  readonly invalid = computed(() => this.status() === 'INVALID');

  readonly validationMessages = Messages.validation_messages;
  readonly loading = signal(false);
  readonly medicineTypesList = signal<MedicineTypeOption[]>([]);
  readonly medicinePotencyList = signal<MedicinePotencyOption[]>([]);
  readonly minDate = new Date();
  readonly maxDate = new Date(new Date().setFullYear(new Date().getFullYear() + 4));

  ngOnInit(): void {
    if (this.data.MedicineId) {
      this.getMedicineById(this.data.MedicineId);
    }
    this.getAllMedicineTypeList();
    this.MedicinesForm.controls.medicineTypeId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => {
        if (id) {
          this.fetchPotency(id);
        }
      });
  }

  getMedicineById(id: string): void {
    this.loading.set(true);
    this.medicineService
      .getMedicineById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (!response.success) return;
          const medicine = response.data;
          this.MedicinesForm.patchValue({
            medicineTypeId: medicine.medicineTypeId,
            medicineName: medicine.medicineName,
            medicineTypePotencyId: medicine.medicineTypePotencyId,
            expiryDate: medicine.expiryDate,
          });
          if (this.data.IsReadOnly) {
            this.MedicinesForm.disable();
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  AddEdit(): void {
    const form = this.MedicinesForm.getRawValue();
    const model: SaveMedicineRequest = {
      ...form,
      medicineTypeId: form.medicineTypeId ?? '',
      medicineTypePotencyId: form.medicineTypePotencyId ?? '',
    };
    if (this.data.MedicineId) {
      model.id = this.data.MedicineId;
    }
    this.loading.set(true);
    this.medicineService.addEditMedicines(model).subscribe({
      next: (response) => {
        this.loading.set(false);
        // On a failure the popup has told the user why; the dialog stays open so nothing typed is lost.
        if (response.success) {
          this.dialogRef.close(true);
        }
      },
      error: () => this.loading.set(false),
    });
  }

  closeClick(): void {
    this.dialogRef.close();
  }

  getAllMedicineTypeList(): void {
    this.loading.set(true);
    this.medicineService
      .getAllMedicineTypes()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.medicineTypesList.set(response.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Loads the potencies of the chosen medicine type. */
  fetchPotency(medicineTypeId: string): void {
    this.medicineService
      .getPotencyListByType(medicineTypeId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.medicinePotencyList.set(response.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }
}
