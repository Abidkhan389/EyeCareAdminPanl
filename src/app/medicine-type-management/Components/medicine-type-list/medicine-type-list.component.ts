import { NgClass } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggle, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { Table } from '../../../interfaces/ITable';
import { NoWhitespaceValidator } from '../../../shared/Validators/validators';
import { Patterns } from '../../../shared/Validators/patterns';
import { Messages } from '../../../shared/Validators/validation-messages';
import { MedicineTypeRow } from '../../models/medicine-type.models';
import { MedicinetypeService } from '../../Services/medicinetype.service';
import { AddeditmecinetypeComponent } from '../addeditmecinetype/addeditmecinetype.component';

@Component({
  selector: 'app-medicine-type-list',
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
  ],
  templateUrl: './medicine-type-list.component.html',
  styleUrl: './medicine-type-list.component.scss',
})
export class MedicineTypeListComponent implements OnInit {
  private readonly medicineTypeService = inject(MedicinetypeService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);

  readonly form = this.fb.group({
    typeName: [
      '',
      [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)],
    ],
  });
  readonly validationMessages = Messages.validation_messages;
  readonly displayedColumns: string[] = ['sn.', 'status', 'typeName', 'MG', 'actions'];

  readonly loading = signal(true);
  readonly rows = signal<MedicineTypeRow[]>([]);
  readonly count = signal(0);
  readonly isCollapsed = signal(true);
  readonly tableParams = signal<Table>({ start: 0, limit: 5, sort: '', order: 'ASC', search: null });

  ngOnInit(): void {
    this.fetchAllMedicineType();
  }

  /** Switches a medicine type on or off. `toggle` is put back to its old position when the server refuses. */
  updateStatus(checked: boolean, medicine: MedicineTypeRow, toggle?: MatSlideToggle): void {
    this.loading.set(true);
    this.medicineTypeService.updateMedicineTypeStatus({ id: medicine.id, status: checked ? 1 : 0 }).subscribe({
      next: (response) => {
        if (response.success) {
          this.setStatus(medicine.id, checked ? 1 : 0);
        } else if (toggle) {
          toggle.checked = !checked;
        }
        this.loading.set(false);
      },
      error: () => {
        if (toggle) {
          toggle.checked = !checked;
        }
        showErrorMessage(ResultMessages.serverError);
        this.loading.set(false);
      },
    });
  }

  /** Advanced search submit. */
  onSubmit(): void {
    this.tableParams.update((params) => ({ ...params, start: 0 }));
    this.fetchAllMedicineType();
  }

  onSort(sort: Sort): void {
    this.tableParams.update((params) => ({ ...params, sort: sort.active, order: sort.direction, start: 0 }));
    this.fetchAllMedicineType();
  }

  resetTable(): void {
    this.form.reset();
    this.fetchAllMedicineType();
  }

  onPaginate(pageEvent: PageEvent): void {
    this.tableParams.update((params) => ({
      ...params,
      limit: pageEvent.pageSize,
      start: pageEvent.pageIndex * pageEvent.pageSize,
    }));
    this.fetchAllMedicineType();
  }

  fetchAllMedicineType(): void {
    this.loading.set(true);
    const request = { ...this.tableParams(), ...this.form.getRawValue() };
    this.medicineTypeService.getAllMedicineType(request).subscribe({
      next: (response) => {
        const list = response.success ? response.data : null;
        this.count.set(list?.totalCount ?? 0);
        this.rows.set(list?.dataList ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showErrorMessage('Failed to load User List data.');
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
    const dialogRef = this.dialog.open(AddeditmecinetypeComponent, {
      disableClose: true,
      autoFocus: false,
      width: '60%',
      data: { MedicineTypeId: id },
    });
    dialogRef
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.fetchAllMedicineType();
        }
      });
  }

  ViewMedicineType(id: string): void {
    this.router.navigate(['view', id], { relativeTo: this.route });
  }

  private setStatus(id: string, status: number): void {
    this.rows.update((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
  }
}

