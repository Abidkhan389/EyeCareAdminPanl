import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { PatientCheckupHistory, PrescriptionMedicineView } from '../../models/patient-checkup-description.models';
import { PatientCheckUpDescriptionService } from '../../Services/patient-check-up-description.service';

@Component({
  selector: 'app-viewpatientcheckup-description',
  imports: [MatCardModule, MatProgressSpinnerModule],
  templateUrl: './viewpatientcheckup-description.component.html',
  styleUrl: './viewpatientcheckup-description.component.scss',
})
export class ViewpatientcheckupDescriptionComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly patientCheckUpDescriptionService = inject(PatientCheckUpDescriptionService);

  readonly loading = signal(true);
  readonly patientAppointmentCheckUpDescription = signal<PatientCheckupHistory | null>(null);
  readonly medicines = computed<PrescriptionMedicineView[]>(
    () => this.patientAppointmentCheckUpDescription()?.medicine ?? [],
  );

  constructor() {
    this.route.params.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      this.GetPatiencheckupDescription(params['id']);
    });
  }

  GetPatiencheckupDescription(id: string) {
    this.loading.set(true);
    this.patientCheckUpDescriptionService
      .getPatientDescriptionByIdForShowHistory(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            this.patientAppointmentCheckUpDescription.set(result.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }
}
