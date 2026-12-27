import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { DoctorAvailability } from '../../models/doctor-availability.model';
import { DoctorAvailabilityService } from '../../Services/doctor-availability.service';

@Component({
  selector: 'app-view-doctor-availability',
  imports: [MatCardModule, MatProgressSpinnerModule],
  templateUrl: './view-doctor-availability.component.html',
  styleUrl: './view-doctor-availability.component.scss',
})
export class ViewDoctorAvailabilityComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(DoctorAvailabilityService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly doctorAvailability = signal<DoctorAvailability | undefined>(undefined);

  ngOnInit(): void {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.getByIdDoctorAvaibality(params['id']);
    });
  }

  getByIdDoctorAvaibality(id: string): void {
    this.loading.set(true);
    this.service
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result.success && result.data) {
            // The page shows the slots in 12-hour time.
            this.doctorAvailability.set({
              ...result.data,
              doctorTimeSlots: (result.data.doctorTimeSlots ?? []).map((slot) => ({
                startTime: this.convertTo12HourFormat(slot.startTime),
                endTime: this.convertTo12HourFormat(slot.endTime),
              })),
            });
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  convertTo12HourFormat(time: string): string {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
  }
}
