import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { MedicineTypeDetail } from '../../models/medicine-type.models';
import { MedicinetypeService } from '../../Services/medicinetype.service';

@Component({
  selector: 'app-view-medicine-type',
  imports: [MatCardModule, MatProgressSpinnerModule],
  templateUrl: './view-medicine-type.component.html',
  styleUrl: './view-medicine-type.component.scss',
})
export class ViewMedicineTypeComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly medicineTypeService = inject(MedicinetypeService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly medicineType = signal<MedicineTypeDetail | null>(null);

  ngOnInit(): void {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.GetMedicineType(params['id']);
    });
  }

  GetMedicineType(id: string): void {
    this.loading.set(true);
    this.medicineTypeService.getMedicineTypeById(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.medicineType.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        showErrorMessage(ResultMessages.serverError);
      },
    });
  }
}
