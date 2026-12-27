import { DatePipe, NgStyle } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { MedicineDetail } from '../../models/medicine.models';
import { MedicinesService } from '../../Services/medicines.service';

@Component({
  selector: 'app-view-medicine',
  imports: [MatCardModule, MatProgressSpinnerModule, NgStyle, DatePipe],
  templateUrl: './view-medicine.component.html',
  styleUrl: './view-medicine.component.scss',
})
export class ViewMedicineComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly medicineService = inject(MedicinesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  /** Null until the medicine has loaded; the template shows "N/A" meanwhile. */
  readonly medicineDetail = signal<MedicineDetail | null>(null);

  ngOnInit(): void {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.getMedicine(params['id']);
    });
  }

  getMedicine(id: string): void {
    this.loading.set(true);
    this.medicineService
      .getMedicineById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.medicineDetail.set(response.data);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  /** Red when the medicine expires today, tomorrow or already has. */
  isExpiringSoon(date: string | null | undefined): boolean {
    if (!date) return false;

    const expiryDate = new Date(date);
    const currentDate = new Date();
    expiryDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    const differenceInDays = Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    return differenceInDays <= 1;
  }
}
