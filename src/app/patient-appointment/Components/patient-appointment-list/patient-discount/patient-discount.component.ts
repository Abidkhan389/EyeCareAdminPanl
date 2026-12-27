import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';

import { Messages } from 'src/app/shared/Validators/validation-messages';
import { PatientDiscountDialogData, PatientDiscountRequest } from '../../../models/patient-appointment.models';
import { PatientAppointmentService } from '../../../Services/patient-appointment.service';

@Component({
  selector: 'app-patient-discount',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './patient-discount.component.html',
  styleUrl: './patient-discount.component.scss',
})
export class PatientDiscountComponent {
  private readonly patientAppointmentService = inject(PatientAppointmentService);
  private readonly dialogRef = inject(MatDialogRef<PatientDiscountComponent>);
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<PatientDiscountDialogData>(MAT_DIALOG_DATA);

  readonly validationMessages = Messages.validation_messages;
  readonly loading = signal(false);
  readonly isEdit = !!this.data.patientId;
  readonly patientFullName = this.data.firstName + '' + this.data.lastName;

  readonly PatientForm = this.fb.group({
    discountFee: this.fb.control<number | null>(null, Validators.required),
  });

  /** Saves the discount (the server's message is shown by the service) and closes the dialog on success. */
  AddEdit() {
    if (this.PatientForm.invalid) {
      this.PatientForm.markAllAsTouched();
      return;
    }
    const model: PatientDiscountRequest = { ...this.PatientForm.getRawValue() };
    if (this.data.patientId) {
      model.patientId = this.data.patientId.replace(/[{}]/g, ''); // removes curly braces around the id
      model.doctorId = this.data.doctorId;
    }
    this.loading.set(true);
    this.patientAppointmentService.addEditPatientDiscount(model).subscribe({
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
}
