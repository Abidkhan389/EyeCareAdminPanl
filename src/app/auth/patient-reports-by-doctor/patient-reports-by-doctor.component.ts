import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';

import { Helpers } from 'src/app/_common/_helper/app_helper';
import { excelGeneratorService } from 'src/app/_common/_helper/excelGeneratorService';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { SessionService } from 'src/app/core/session/session.service';
import { PatientReportsByDoctorService } from './patient-reports-by-doctor.service';

@Component({
  selector: 'app-patient-reports-by-doctor',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    DragDropModule,
    ReactiveFormsModule,
  ],
  templateUrl: './patient-reports-by-doctor.component.html',
  styleUrls: ['./patient-reports-by-doctor.component.scss'],
})
export class PatientReportsByDoctorComponent {
  private readonly reportsService = inject(PatientReportsByDoctorService);
  private readonly dialogRef = inject(MatDialogRef<PatientReportsByDoctorComponent>);
  private readonly session = inject(SessionService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly loading = signal(false);
  readonly maxDate = new Date();
  readonly minDate = this.getDateYearsBack(3);
  readonly reportForm = this.fb.group({
    fromDate: this.fb.control<Date | null>(null),
    toDate: this.fb.control<Date | null>(null),
  });

  /** Loads the report and, only when the server answered `success`, downloads it as an Excel file. */
  GetCheckedPatientHistoryByDoctorReport() {
    this.loading.set(true);
    const raw = this.reportForm.getRawValue();
    const model = {
      fromDate: Helpers.formatDate(raw.fromDate),
      toDate: Helpers.formatDate(raw.toDate),
    };

    this.reportsService
      .getCheckedPatientHistoryByDoctorReport(model)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          if (!res.success) {
            showErrorMessage(res.message);
            return;
          }
          const userName = this.session.read().fullName;
          const fileName = `PatientReport_${userName}_${Helpers.formatDate(new Date())}`;

          excelGeneratorService
            .exportDoctorPatientReport(res.data, fileName)
            .then(() => {
              showSuccessMessage('Excel downloaded successfully');
              this.dialogRef.close(true);
            })
            .catch(() => showErrorMessage('The Excel file could not be created.'));
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Closes the dialog without a report. */
  closeClick() {
    this.dialogRef.close();
  }

  private getDateYearsBack(years: number): Date {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date;
  }
}
