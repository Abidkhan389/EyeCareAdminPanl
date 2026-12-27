import { NgClass } from '@angular/common';
import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';

import { Helpers } from 'src/app/_common/_helper/app_helper';
import { DayOfWeek } from 'src/app/_common/_helper/enum';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage, showSuccessMessage } from 'src/app/_common/messages';
import { Table } from 'src/app/interfaces/ITable';
import { DoctorAvailability, DoctorTimeSlot } from '../../models/doctor-availability.model';
import { DoctorAvailabilityService } from '../../Services/doctor-availability.service';
import { AddEditDoctorAvailabilityComponent } from './add-edit-doctor-availability/add-edit-doctor-availability.component';

@Component({
  selector: 'app-doctor-availability-list',
  imports: [
    MatFormFieldModule,
    MatSelectModule,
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
  templateUrl: './doctor-availability-list.component.html',
  styleUrl: './doctor-availability-list.component.scss',
})
export class DoctorAvailabilityListComponent implements OnInit {
  private readonly service = inject(DoctorAvailabilityService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);

  readonly form = this.fb.group({
    dayId: this.fb.control<number | null>(null),
  });
  readonly weekDays = Helpers.enumToArray(DayOfWeek) as { id: number; name: string }[];
  readonly displayedColumns = ['sn.', 'status', 'doctorName', 'dayName', 'doctorTimeSlots', 'appointmentDurationMinutes', 'actions'];

  readonly loading = signal(true);
  readonly count = signal(0);
  readonly pageSize = signal(5);
  readonly isCollapsed = signal(true);
  /** Undefined until the first answer arrives (the table then shows neither rows nor the empty message). */
  readonly dataSource = signal<MatTableDataSource<DoctorAvailability> | undefined>(undefined);
  private readonly sort = viewChild(MatSort);

  private readonly tableParams: Table & { dayId?: number | null } = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };

  ngOnInit(): void {
    this.fetchAlldoctorAvailability();
  }

  updateStatus(checked: boolean, row: DoctorAvailability): void {
    this.loading.set(true);
    this.service
      .activeInActive({ id: row.availabilityId, status: checked ? 1 : 0 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            showSuccessMessage(response.message);
            this.setRowStatus(row.availabilityId, checked ? 1 : 0);
          } else {
            showErrorMessage(response.message);
            this.setRowStatus(row.availabilityId, checked ? 0 : 1);
          }
        },
        error: () => {
          this.setRowStatus(row.availabilityId, checked ? 0 : 1);
          showErrorMessage(ResultMessages.serverError);
        },
      });
  }

  /** Advanced search submit. */
  onSubmit(): void {
    this.tableParams.start = 0;
    this.fetchAlldoctorAvailability();
  }

  onSort(sort: Sort): void {
    this.tableParams.sort = sort.active;
    this.tableParams.order = sort.direction;
    this.tableParams.start = 0;
    this.fetchAlldoctorAvailability();
  }

  resetTable(): void {
    this.form.reset();
    this.fetchAlldoctorAvailability();
  }

  onPaginate(pageEvent: PageEvent): void {
    this.tableParams.limit = pageEvent.pageSize;
    this.tableParams.start = pageEvent.pageIndex * pageEvent.pageSize;
    this.pageSize.set(pageEvent.pageSize);
    this.fetchAlldoctorAvailability();
  }

  fetchAlldoctorAvailability(): void {
    this.loading.set(true);
    Object.assign(this.tableParams, this.form.getRawValue());

    this.service
      .getAllByProc(this.tableParams)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const list = response.success ? response.data : null;
          const source = new MatTableDataSource(list?.dataList ?? []);
          source.sort = this.sort() ?? null;
          this.count.set(list?.totalCount ?? 0);
          this.dataSource.set(source);
        },
        error: () => {
          this.showFailure('Failed to load doctorAvailability List data.');
        },
      });
  }

  AddEdit(id?: string): void {
    const dialogRef = this.dialog.open(AddEditDoctorAvailabilityComponent, {
      disableClose: true,
      autoFocus: false,
      width: '60%',
      data: { id },
    });
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAlldoctorAvailability();
      }
    });
  }

  ViewDoctorAvailability(id: string): void {
    this.router.navigate(['view', id], { relativeTo: this.route });
  }

  getFormattedTimeSlots(timeSlots: DoctorTimeSlot[] | undefined): string {
    if (!timeSlots || timeSlots.length === 0) {
      return 'N/A';
    }
    return timeSlots
      .map((slot) => {
        const start = this.convertTo12HourFormat(slot?.startTime);
        const end = this.convertTo12HourFormat(slot?.endTime);
        return start && end ? `${start} - ${end}` : 'Invalid Time';
      })
      .join(', ');
  }

  convertTo12HourFormat(time?: string): string {
    if (!time) return 'Invalid Time';
    const timeParts = time.split(':');
    if (timeParts.length < 2) return 'Invalid Time';
    const [hours, minutes] = timeParts.map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 'Invalid Time';

    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  private setRowStatus(id: string, status: number): void {
    const source = this.dataSource();
    if (!source) return;
    source.data = source.data.map((row) => (row.availabilityId === id ? { ...row, status } : row));
  }

  private showFailure(failMessage: string): void {
    this.snackBar.open(failMessage, 'Retry', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['error-snackbar'],
    });
  }
}
