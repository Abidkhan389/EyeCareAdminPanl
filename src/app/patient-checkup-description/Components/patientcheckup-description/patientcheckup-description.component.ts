import { DatePipe, NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCollapse, NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { Table } from 'src/app/interfaces/ITable';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import {
  PatientCheckupDialogData,
  PatientCheckupHistory,
  PatientCheckupListRequest,
  PatientCheckupRow,
  PrescriptionMedicineView,
} from '../../models/patient-checkup-description.models';
import { PatientCheckUpDescriptionService } from '../../Services/patient-check-up-description.service';
import { AddEditPatientCheckupDescriptionComponent } from './add-edit-patient-checkup-description/add-edit-patient-checkup-description.component';

@Component({
  selector: 'app-patientcheckup-description',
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
  templateUrl: './patientcheckup-description.component.html',
  styleUrl: './patientcheckup-description.component.scss',
})
export class PatientcheckupDescriptionComponent implements OnInit {
  private readonly patientCheckUpDescriptionService = inject(PatientCheckUpDescriptionService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly modalService = inject(NgbModal);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(true);
  readonly dataSource = signal<PatientCheckupRow[]>([]);
  readonly count = signal(0);
  readonly isCollapsed = signal(true);
  readonly pageSize = signal(5);
  /** The prescription shown in the print preview. */
  readonly patientAppointmentCheckUpDescription = signal<PatientCheckupHistory | null>(null);
  readonly medicines = computed<PrescriptionMedicineView[]>(
    () => this.patientAppointmentCheckUpDescription()?.medicine ?? [],
  );

  readonly displayedColumns: string[] = ['sn.', 'status', 'doctorName', 'firstName', 'lastName', 'cnic', 'city', 'phoneNumber', 'appointmentDate', 'actions'];
  /** One month ahead. */
  readonly maxDate = new Date(new Date().setMonth(new Date().getMonth() + 1));

  readonly form = this.fb.group({
    firstName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    lastName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    city: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    cnic: ['', [NoWhitespaceValidator, Validators.maxLength(50)]],
    phoneNumber: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.Num), Validators.maxLength(50)]],
    appoitmentDate: this.fb.control<Date | null>(null, [NoWhitespaceValidator]),
  });

  /** Paging and sorting state that is sent with every list request. */
  private readonly paging: Table = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };

  ngOnInit(): void {
    this.fetchAllPatientAppointmentCheckUpHistory();
  }

  /** Flips the active switch of a prescription; the row is replaced so the switch shows the real state. */
  updateStatus(checked: boolean, row: PatientCheckupRow) {
    this.loading.set(true);
    const status = checked ? 1 : 0;
    const previous = row.status;

    this.patientCheckUpDescriptionService
      .activeInActive({ id: row.prescriptionId, status })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.setRowStatus(row.prescriptionId, response.success ? status : previous),
        error: () => {
          this.setRowStatus(row.prescriptionId, previous);
          showErrorMessage(ResultMessages.serverError);
        },
      });
  }

  /** On Advance Search Submit */
  onSubmit() {
    this.paging.start = 0;
    this.fetchAllPatientAppointmentCheckUpHistory();
  }

  /** Sorting on a column with MatSort (the server sorts). */
  onSort(sort: Sort) {
    this.paging.sort = sort.active;
    this.paging.order = sort.direction;
    this.paging.start = 0;
    this.fetchAllPatientAppointmentCheckUpHistory();
  }

  /** Reset the advanced search fields and reload. */
  resetTable() {
    this.form.reset();
    this.fetchAllPatientAppointmentCheckUpHistory();
  }

  onPaginate(pageEvent: PageEvent) {
    this.paging.limit = pageEvent.pageSize;
    this.paging.start = pageEvent.pageIndex * pageEvent.pageSize;
    this.pageSize.set(pageEvent.pageSize);
    this.fetchAllPatientAppointmentCheckUpHistory();
  }

  fetchAllPatientAppointmentCheckUpHistory() {
    this.loading.set(true);
    const request: PatientCheckupListRequest = {
      ...this.paging,
      ...this.form.getRawValue(),
      appoitmentDate: this.appointmentDateForRequest(),
    };
    this.patientCheckUpDescriptionService.getAllByProc(request).subscribe({
      next: (response) => {
        this.count.set(response.data.totalCount);
        this.dataSource.set(response.data.dataList);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showErrorMessage('Failed to load patient Appointment data.');
      },
    });
  }

  showErrorMessage(failMessage: string) {
    this.snackBar.open(failMessage, 'Retry', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['error-snackbar'],
    });
  }

  AddEdit(patient?: PatientCheckupRow) {
    const dialogRef = this.dialog.open<AddEditPatientCheckupDescriptionComponent, PatientCheckupDialogData, boolean>(
      AddEditPatientCheckupDescriptionComponent,
      { disableClose: true, autoFocus: false, width: '60%', data: { prescriptionObj: patient } },
    );
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllPatientAppointmentCheckUpHistory();
      }
    });
  }

  viewPatientAppointment(id: string): void {
    this.router.navigate(['view', id], { relativeTo: this.route });
  }

  /** Loads a prescription and opens the print preview (`content` is the template of the modal). */
  printPatientCheckUpDescription(content: unknown, id: string) {
    this.loading.set(true);
    this.patientCheckUpDescriptionService
      .getPatientDescriptionByIdForShowHistory(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          if (result) {
            this.patientAppointmentCheckUpDescription.set(result.data);
            this.openDetailModal(content);
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  openDetailModal(content: unknown) {
    const modalOptions: NgbModalOptions = { backdrop: 'static', keyboard: false, size: 'lg', centered: true };
    this.modalService.open(content, modalOptions);
  }

  trackByIndex(index: number): number {
    return index;
  }

  /** Prints the preview: swaps the page body for the preview, prints, then reloads the app. */
  onPrint() {
    const printContents = document.getElementById('print');
    if (!printContents) {
      return;
    }
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = `
            <div id="print">
              ${printContents.innerHTML}
            </div>
          `;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload(); // Restore Angular app
  }

  private setRowStatus(prescriptionId: string, status: number) {
    this.dataSource.update((rows) => rows.map((row) => (row.prescriptionId === prescriptionId ? { ...row, status } : row)));
  }

  /** The chosen date as `yyyy-MM-dd` (the picked day, not shifted by the time zone), or null. */
  private appointmentDateForRequest(): string | null {
    const value = this.form.controls.appoitmentDate.value;
    if (!value) {
      return null;
    }
    const selected = new Date(value);
    if (isNaN(selected.getTime())) {
      return null;
    }
    selected.setMinutes(selected.getMinutes() - selected.getTimezoneOffset());
    return selected.toISOString().split('T')[0];
  }
}
