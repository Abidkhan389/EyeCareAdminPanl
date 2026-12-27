import { DatePipe, NgClass, NgStyle } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { MedicineListItem, MedicineListRequest } from '../../models/medicine.models';
import { MedicinesService } from '../../Services/medicines.service';
import { AddEditMedicineComponent } from './add-edit-medicine/add-edit-medicine.component';
import { MedicineDoctorManagementComponent } from './medicine-doctor-management/medicine-doctor-management.component';

@Component({
  selector: 'app-medicine-list',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    ReactiveFormsModule,
    NgbCollapse,
    NgClass,
    NgStyle,
    DatePipe,
  ],
  templateUrl: './medicine-list.component.html',
  styleUrl: './medicine-list.component.scss',
})
export class MedicineListComponent implements OnInit {
  private readonly medicinesService = inject(MedicinesService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmationService = inject(ConfirmationService);

  readonly form = this.fb.group({
    medicineName: [
      '',
      Validators.compose([NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]),
    ],
  });
  readonly loading = signal(true);
  readonly rows = signal<MedicineListItem[]>([]);
  readonly count = signal(0);
  readonly isCollapsed = signal(true);
  readonly displayedColumns: string[] = [
    'sn.',
    'status',
    'medicineName',
    'medicineTypeName',
    'medicineTypePotencyName',
    'expiryDate',
    'actions',
  ];
  readonly validationMessages = Messages.validation_messages;
  /** Server-side paging and sorting; the advanced-search field is merged in before each request. */
  readonly tableParams: MedicineListRequest = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };

  ngOnInit(): void {
    this.fetchAllMedicines();
  }

  toggleFilters(): void {
    this.isCollapsed.update((collapsed) => !collapsed);
  }

  /**
   * The slide toggle has already flipped on screen when this runs, so nothing is saved until the
   * user confirms; cancelling (or a failed request) puts the toggle back.
   */
  async updateStatus(toggle: MatSlideToggleChange, medicine: MedicineListItem): Promise<void> {
    const activate = toggle.checked;
    const name = medicine.medicineName ? `"${medicine.medicineName}"` : 'this medicine';
    const answer = await this.confirmationService.confirm(
      activate ? `Activate ${name}?` : `Deactivate ${name}?`,
      activate ? 'It will be available again.' : 'It will no longer be available. You can activate it again later.',
      activate ? 'Yes, activate' : 'Yes, deactivate',
      'Cancel',
    );
    if (!answer.isConfirmed) {
      toggle.source.checked = !activate;
      return;
    }

    this.loading.set(true);
    const status = activate ? 1 : 0;

    this.medicinesService
      .updateMedicinesStatus({ id: medicine.id, status })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            showSuccessMessage(response.message);
            this.rows.update((rows) => rows.map((row) => (row.id === medicine.id ? { ...row, status } : row)));
          } else {
            showErrorMessage(response.message);
            toggle.source.checked = !activate;
          }
        },
        error: () => {
          toggle.source.checked = !activate;
          showErrorMessage(ResultMessages.serverError);
        },
      });
  }

  /** Advanced search submit. */
  onSubmit(): void {
    this.tableParams.start = 0;
    this.fetchAllMedicines();
  }

  onSort(sort: Sort): void {
    this.tableParams.sort = sort.active;
    this.tableParams.order = sort.direction;
    this.tableParams.start = 0;
    this.fetchAllMedicines();
  }

  resetTable(): void {
    this.form.reset();
    this.fetchAllMedicines();
  }

  onPaginate(pageEvent: PageEvent): void {
    this.tableParams.limit = pageEvent.pageSize;
    this.tableParams.start = pageEvent.pageIndex * pageEvent.pageSize;
    this.fetchAllMedicines();
  }

  fetchAllMedicines(): void {
    this.loading.set(true);
    Object.assign(this.tableParams, this.form.value);
    this.medicinesService.getAllMedicines(this.tableParams).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.count.set(response.data.totalCount);
          this.rows.set(response.data.dataList);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showErrorMessage('Failed to load medicine type List data.');
      },
    });
  }

  showErrorMessage(failMessage: string): void {
    this.snackBar.open(failMessage, 'Retry', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['error-snackbar'],
    });
  }

  AddEdit(id?: string): void {
    const dialogRef = this.dialog.open(AddEditMedicineComponent, {
      disableClose: true,
      autoFocus: false,
      width: '60%',
      data: { MedicineId: id },
    });
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllMedicines();
      }
    });
  }

  ViewMedicines(id: string): void {
    this.router.navigate(['view', id], { relativeTo: this.route });
  }

  /** Red when the medicine expires today, tomorrow or already has. */
  isExpiringSoon(date: string | null): boolean {
    if (!date) return false;

    const expiryDate = new Date(date);
    const currentDate = new Date();
    expiryDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);

    const differenceInDays = Math.ceil((expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    return differenceInDays <= 1;
  }

  ManageMedicineDoctor(medicineId: string): void {
    const medicineList = this.rows();
    if (medicineList.length === 0) {
      return;
    }

    const medicine = medicineList.find((x) => x.id === medicineId);
    const dialogRef = this.dialog.open(MedicineDoctorManagementComponent, {
      disableClose: true,
      autoFocus: false,
      width: '60%',
      data: {
        MedicineId: medicineId,
        MedicineName: medicine ? medicine.medicineName : 'Not Found',
      },
    });
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllMedicines();
      }
    });
  }
}
