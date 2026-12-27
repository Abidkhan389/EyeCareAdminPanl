import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { PatientAppointmentDetail } from '../../models/patient-appointment.models';
import { PatientAppointmentService } from '../../Services/patient-appointment.service';

@Component({
  selector: 'app-view-patient-appointment',
  imports: [MatCardModule, MatProgressSpinnerModule, DatePipe],
  templateUrl: './view-patient-appointment.component.html',
  styleUrl: './view-patient-appointment.component.scss',
})
export class ViewPatientAppointmentComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly patientAppointmentService = inject(PatientAppointmentService);

  readonly loading = signal(true);
  readonly patientAppointment = signal<PatientAppointmentDetail | null>(null);

  constructor() {
    this.route.params.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      this.GetMedicineType(params['id']);
    });
  }

  GetMedicineType(id: string) {
    this.loading.set(true);
    this.patientAppointmentService
      .getPatientAppointmentById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            this.patientAppointment.set(result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }
}
