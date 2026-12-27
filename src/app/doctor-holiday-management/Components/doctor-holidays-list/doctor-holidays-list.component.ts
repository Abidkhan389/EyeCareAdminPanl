import { DatePipe, NgClass } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { Table } from 'src/app/interfaces/ITable';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { DoctorHoliday, DoctorHolidayListRequest } from '../../models/doctor-holiday.model';
import { DoctorHolidayService } from '../../Services/doctor-holiday.service';
import { AddEditDoctorHolidaysComponent } from './add-edit-doctor-holidays/add-edit-doctor-holidays.component';
import { DayNamePopupComponent } from './day-name-popup/day-name-popup.component';

@Component({
  selector: 'app-doctor-holidays-list',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatDatepickerModule,
    MatProgressBarModule,
    ReactiveFormsModule,
    NgbCollapse,
    NgClass,
    DatePipe,
  ],
  templateUrl: './doctor-holidays-list.component.html',
  styleUrl: './doctor-holidays-list.component.scss',
})
export class DoctorHolidaysListComponent implements OnInit {
  private readonly service = inject(DoctorHolidayService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    firstName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    lastName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    fromDate: this.fb.control<Date | string | null>(null),
    toDate: this.fb.control<Date | string | null>(null),
  });
  readonly displayedColumns = ['sn.', 'status', 'firstName', 'lastName', 'fromDate', 'toDate', 'dayName', 'actions'];
  /** The latest date the filters accept: one year from today. */
  readonly maxDate = this.nextYear();

  readonly loading = signal(true);
  readonly count = signal(0);
  readonly pageSize = signal(5);
  readonly isCollapsed = signal(true);
  /** Undefined until the first answer arrives (the table then shows neither rows nor the empty message). */
  readonly rows = signal<DoctorHoliday[] | undefined>(undefined);

  private readonly tableParams: Table = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };

  ngOnInit(): void {
    this.fetchAllDoctorHoliday();
  }

  updateStatus(checked: boolean, row: DoctorHoliday): void {
    this.loading.set(true);
    this.service
      .activeInActive({ id: row.doctorHolidayId, status: checked ? 1 : 0 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            showSuccessMessage(response.message);
            this.setRowStatus(row.doctorHolidayId, checked ? 1 : 0);
          } else {
            showErrorMessage(response.message);
            this.setRowStatus(row.doctorHolidayId, checked ? 0 : 1);
          }
        },
        error: () => {
          this.setRowStatus(row.doctorHolidayId, checked ? 0 : 1);
          showErrorMessage(ResultMessages.serverError);
        },
      });
  }

  /** Advanced search submit. */
  onSubmit(): void {
    this.tableParams.start = 0;
    this.fetchAllDoctorHoliday();
  }

  onSort(sort: Sort): void {
    this.tableParams.sort = sort.active;
    this.tableParams.order = sort.direction;
    this.tableParams.start = 0;
    this.fetchAllDoctorHoliday();
  }

  resetTable(): void {
    this.form.reset();
    this.fetchAllDoctorHoliday();
  }

  onPaginate(pageEvent: PageEvent): void {
    this.tableParams.limit = pageEvent.pageSize;
    this.tableParams.start = pageEvent.pageIndex * pageEvent.pageSize;
    this.pageSize.set(pageEvent.pageSize);
    this.fetchAllDoctorHoliday();
  }

  fetchAllDoctorHoliday(): void {
    this.handleDateSelection('fromDate');
    this.handleDateSelection('toDate');
    this.loading.set(true);
    const request: DoctorHolidayListRequest = Object.assign(this.tableParams, this.form.getRawValue());

    this.service
      .getAllByProcDoctorHolidays(request)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const list = response.success ? response.data : null;
          this.count.set(list?.totalCount ?? 0);
          this.rows.set(list?.dataList ?? []);
        },
        error: () => showErrorMessage('Failed to load Doctor Holiday List data.'),
      });
  }

  AddEdit(id?: string): void {
    const dialogRef = this.dialog.open(AddEditDoctorHolidaysComponent, {
      disableClose: true,
      autoFocus: false,
      width: '60%',
      maxHeight: '90vh',
      data: { doctorHolidayId: id },
    });
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllDoctorHoliday();
      }
    });
  }

  /** Turns a picked date into `YYYY-MM-DD` (local day), clamps it to `maxDate`, and clears an unusable value. */
  handleDateSelection(fieldName: 'fromDate' | 'toDate'): void {
    const control = this.form.controls[fieldName];
    const value = control.value;
    if (!value) {
      control.setValue(null);
      return;
    }

    const selectedDate = new Date(value);
    if (isNaN(selectedDate.getTime())) {
      control.setValue(null);
      return;
    }
    if (selectedDate > this.maxDate) {
      control.setValue(this.maxDate);
      return;
    }

    // Shift by the time-zone offset so toISOString() keeps the local calendar day.
    selectedDate.setMinutes(selectedDate.getMinutes() - selectedDate.getTimezoneOffset());
    control.setValue(selectedDate.toISOString().split('T')[0]);
  }

  openDayPopup(dayNames: string[]): void {
    this.dialog.open(DayNamePopupComponent, {
      width: '300px',
      data: { days: dayNames },
    });
  }

  private setRowStatus(id: string, status: number): void {
    this.rows.update((rows) => rows?.map((row) => (row.doctorHolidayId === id ? { ...row, status } : row)));
  }

  private nextYear(): Date {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date;
  }
}
