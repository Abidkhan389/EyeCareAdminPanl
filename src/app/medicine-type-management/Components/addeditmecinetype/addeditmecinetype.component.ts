import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { Patterns } from '../../../shared/Validators/patterns';
import { NoWhitespaceValidator } from '../../../shared/Validators/validators';
import { AddEditMedicineTypeRequest } from '../../models/medicine-type.models';
import { MedicinetypeService } from '../../Services/medicinetype.service';

/** What the list (or another screen) passes to the dialog. */
export interface AddEditMedicineTypeDialogData {
  /** Present when editing. */
  MedicineTypeId?: string;
  /** Show the record without allowing changes. */
  IsReadOnly?: boolean;
}

@Component({
  selector: 'app-addeditmecinetype',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './addeditmecinetype.component.html',
  styleUrl: './addeditmecinetype.component.scss',
})
export class AddeditmecinetypeComponent implements OnInit {
  private readonly medicineTypeService = inject(MedicinetypeService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject<MatDialogRef<AddeditmecinetypeComponent, boolean>>(MatDialogRef);
  readonly data = inject<AddEditMedicineTypeDialogData>(MAT_DIALOG_DATA);

  readonly addOnBlur = true;
  readonly separatorKeysCodes = [ENTER, COMMA] as const;

  readonly loading = signal(false);

  /** The type name is limited to 50 characters, like the backend validator. */
  readonly MedicineTypeForm = this.fb.group({
    typeName: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)],
    ],
    medicinePotency: this.fb.array<FormControl<string>>([]),
  });

  /** True while the form must not be saved (kept as a signal: loading a record changes it asynchronously). */
  readonly invalid = toSignal(this.MedicineTypeForm.statusChanges.pipe(map((status) => status === 'INVALID')), {
    initialValue: true,
  });

  /** The chip controls, mirrored from the form array so the template can react to changes. */
  readonly potencyControls = signal<FormControl<string>[]>([]);

  get medicinePotency() {
    return this.MedicineTypeForm.controls.medicinePotency;
  }

  ngOnInit(): void {
    if (this.data.MedicineTypeId) {
      this.GetMedicineType();
    }
  }

  addmedicinePotency(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.medicinePotency.push(this.fb.control(value));
      this.syncPotencies();
    }
    if (event.input) {
      event.input.value = '';
    }
  }

  removemedicinePotency(index: number): void {
    this.medicinePotency.removeAt(index);
    this.syncPotencies();
  }

  editmedicinePotency(index: number, event: MatChipEditedEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.medicinePotency.at(index).setValue(value);
    }
  }

  GetMedicineType(): void {
    this.loading.set(true);
    this.medicineTypeService.getMedicineTypeById(this.data.MedicineTypeId as string).subscribe({
      next: (response) => {
        if (response.success) {
          this.MedicineTypeForm.patchValue({ typeName: response.data.typeName });
          this.medicinePotency.clear();
          (response.data.medicinePotency ?? []).forEach((potency) => {
            this.medicinePotency.push(new FormControl(potency, { nonNullable: true, validators: Validators.required }));
          });
          this.syncPotencies();
          if (this.data.IsReadOnly) {
            this.MedicineTypeForm.disable();
          }
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        showErrorMessage(ResultMessages.serverError);
      },
    });
  }

  AddEdit(): void {
    this.loading.set(true);
    const model: AddEditMedicineTypeRequest = this.MedicineTypeForm.getRawValue();
    if (this.data.MedicineTypeId) {
      model.medicineTypeId = this.data.MedicineTypeId;
    }
    this.medicineTypeService.addEditMedicineType(model).subscribe({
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

  /** Closes the dialog without saving. */
  closeClick(): void {
    this.dialogRef.close();
  }

  private syncPotencies(): void {
    this.potencyControls.set([...this.medicinePotency.controls]);
  }
}
