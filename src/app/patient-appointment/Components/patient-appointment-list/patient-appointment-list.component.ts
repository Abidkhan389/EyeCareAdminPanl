import { DatePipe, NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';

import { IcheckupStatus } from 'src/app/_common/_interfaces/doctor/IcheckupStatus';
import { ResultMessages } from 'src/app/_common/constant';
import { showConfirmationMessage, showErrorMessage } from 'src/app/_common/messages';
import { SessionService } from 'src/app/core/session/session.service';
import { Table } from 'src/app/interfaces/ITable';
import { AddEditPatientCheckupDescriptionComponent } from 'src/app/patient-checkup-description/Components/patientcheckup-description/add-edit-patient-checkup-description/add-edit-patient-checkup-description.component';
import { PatientCheckupDialogData } from 'src/app/patient-checkup-description/models/patient-checkup-description.models';
import { ROLES } from 'src/app/shared/models/ROLES';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import {
  AddEditPatientAppointmentDialogData,
  PatientAppointmentListRequest,
  PatientAppointmentRow,
  PatientDiscountDialogData,
} from '../../models/patient-appointment.models';
import { PatientAppointmentService } from '../../Services/patient-appointment.service';
import { AddEditPatientAppointmentComponent } from './add-edit-patient-appointment/add-edit-patient-appointment.component';
import { PatientDiscountComponent } from './patient-discount/patient-discount.component';

@Component({
  selector: 'app-patient-appointment-list',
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
    DatePipe,
  ],
  templateUrl: './patient-appointment-list.component.html',
  styleUrl: './patient-appointment-list.component.scss',
})
export class PatientAppointmentListComponent implements OnInit {
  private readonly patientAppointmentService = inject(PatientAppointmentService);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  private readonly session = inject(SessionService);

  readonly loading = signal(true);
  readonly dataSource = signal<PatientAppointmentRow[]>([]);
  readonly count = signal(0);
  readonly isCollapsed = signal(true);
  readonly pageSize = signal(5);

  readonly displayedColumns: string[] = ['sn.', 'status', 'firstName', 'lastName', 'gender', 'cnic', 'city', 'patientPhoneNumber', 'AppointmentTime', 'timeSlot', 'CheckUpStatus', 'doctoerName', 'actions'];
  readonly maxDate = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0];

  /** Doctors and their assistants may tick a patient as checked up. */
  readonly canCheckUp = computed(() => this.hasAnyRole([ROLES.Doctor, ROLES.DoctorAssistant]));
  /** Only doctors may write the prescription of a waiting patient. */
  readonly isDoctor = computed(() => this.hasAnyRole([ROLES.Doctor]));

  readonly form = this.fb.group({
    firstName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    lastName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    city: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
    cnic: ['', [NoWhitespaceValidator, Validators.maxLength(50)]],
    mobileNumber: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.Num), Validators.maxLength(50)]],
    appoitmentDate: ['', [NoWhitespaceValidator]],
  });

  /** Paging and sorting state that is sent with every list request. */
  private readonly paging: Table = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };

  ngOnInit(): void {
    this.fetchAllPatientAppointment();
  }

  /** Flips the active switch of a patient; the row is replaced so the switch shows the real state. */
  updateStatus(checked: boolean, patientAppointment: PatientAppointmentRow) {
    this.loading.set(true);
    const status = checked ? 1 : 0;
    const previous = patientAppointment.status;

    this.patientAppointmentService
      .patientAppointmentStatus({ id: patientAppointment.patientId, status })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.setRowStatus(patientAppointment.patientId, response.success ? status : previous),
        error: () => {
          this.setRowStatus(patientAppointment.patientId, previous);
          showErrorMessage(ResultMessages.serverError);
        },
      });
  }

  /** On Advance Search Submit */
  onSubmit() {
    this.paging.start = 0;
    this.fetchAllPatientAppointment();
  }

  /** Sorting on a column with MatSort (the server sorts). */
  onSort(sort: Sort) {
    this.paging.sort = sort.active;
    this.paging.order = sort.direction;
    this.paging.start = 0;
    this.fetchAllPatientAppointment();
  }

  /** Reset the advanced search fields and reload. */
  resetTable() {
    this.form.reset();
    this.fetchAllPatientAppointment();
  }

  onPaginate(pageEvent: PageEvent) {
    this.paging.limit = pageEvent.pageSize;
    this.paging.start = pageEvent.pageIndex * pageEvent.pageSize;
    this.pageSize.set(pageEvent.pageSize);
    this.fetchAllPatientAppointment();
  }

  fetchAllPatientAppointment() {
    this.loading.set(true);
    const request: PatientAppointmentListRequest = {
      ...this.paging,
      ...this.form.getRawValue(),
      appoitmentDate: this.appointmentDateForRequest(),
    };
    this.patientAppointmentService.getAllPatientAppointment(request).subscribe({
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

  AddEdit(patientId?: string) {
    const dialogRef = this.dialog.open<AddEditPatientAppointmentComponent, AddEditPatientAppointmentDialogData, boolean>(
      AddEditPatientAppointmentComponent,
      { disableClose: true, autoFocus: false, width: '60%', data: { patientId } },
    );
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllPatientAppointment();
      }
    });
  }

  viewPatientAppointment(id: string): void {
    this.router.navigate(['view', id], { relativeTo: this.route });
  }

  /** Opens the prescription dialog for a waiting patient; after saving, goes to the history screen. */
  patientAppointmentForDescription(patient: PatientAppointmentRow) {
    const dialogRef = this.dialog.open<AddEditPatientCheckupDescriptionComponent, PatientCheckupDialogData, boolean>(
      AddEditPatientCheckupDescriptionComponent,
      { disableClose: true, autoFocus: false, width: '90%', data: { patient } },
    );
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.router.navigate(['/PatientHistory']);
      }
    });
  }

  applyDiscount(patient: PatientAppointmentRow) {
    const dialogRef = this.dialog.open<PatientDiscountComponent, PatientDiscountDialogData, boolean>(PatientDiscountComponent, {
      disableClose: true,
      autoFocus: false,
      width: '90%',
      data: {
        patientId: patient.patientId,
        doctorId: patient.doctorId,
        firstName: patient.firstName,
        lastName: patient.lastName,
      },
    });
    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.fetchAllPatientAppointment();
      }
    });
  }

  patientAppointmentCheckUpConfirmation(patient: PatientAppointmentRow) {
    showConfirmationMessage('Confirm checkup?', 'Yes, Checked Up', 'Patient Checkup').then((result) => {
      if (result.isConfirmed) {
        this.patientAppointmentCheckUp(patient);
      }
    });
  }

  patientAppointmentCheckUp(patient: PatientAppointmentRow) {
    this.loading.set(true);
    const model: IcheckupStatus = { patientId: patient.patientId, doctorId: patient.doctorId };

    this.patientAppointmentService
      .updatePatientAppointmentStatus(model)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.fetchAllPatientAppointment();
          }
        },
        error: () => this.showErrorMessage('Failed to update patient appointment status.'),
      });
  }

  private hasAnyRole(allowed: string[]): boolean {
    const roles = this.session.user().roles;
    return allowed.some((role) => roles.includes(role));
  }

  private setRowStatus(patientId: string, status: number) {
    this.dataSource.update((rows) => rows.map((row) => (row.patientId === patientId ? { ...row, status } : row)));
  }

  /** The chosen date as an ISO date-time in local time (what the API expects), or null when empty or invalid. */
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
    return selected.toISOString();
  }
}
