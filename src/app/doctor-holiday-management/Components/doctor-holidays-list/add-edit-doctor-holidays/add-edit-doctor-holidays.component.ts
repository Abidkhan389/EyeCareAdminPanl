import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';

import { ResultMessages } from 'src/app/_common/constant';
import { IdoctorDto } from 'src/app/_common/_interfaces/doctor/IdoctorDto';
import { LookUpService } from 'src/app/_common/_services/look-up.service';
import { showErrorMessage } from 'src/app/_common/messages';
import { SessionService } from 'src/app/core/session/session.service';
import { RoleBasedDisableDirective } from 'src/app/shared/directives/role-based-disable.directive';
import { ROLES } from 'src/app/shared/models/ROLES';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { DoctorHolidayService } from '../../../Services/doctor-holiday.service';

/** What the list passes when opening the dialog: the holiday to edit, none to create. */
export interface AddEditDoctorHolidayData {
  doctorHolidayId?: string;
}

@Component({
  selector: 'app-add-edit-doctor-holidays',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    RoleBasedDisableDirective,
  ],
  templateUrl: './add-edit-doctor-holidays.component.html',
  styleUrl: './add-edit-doctor-holidays.component.scss',
})
export class AddEditDoctorHolidaysComponent implements OnInit {
  private readonly service = inject(DoctorHolidayService);
  private readonly lookUp = inject(LookUpService);
  private readonly session = inject(SessionService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AddEditDoctorHolidaysComponent>);
  protected readonly data = inject<AddEditDoctorHolidayData>(MAT_DIALOG_DATA);

  readonly validationMessages = Messages.validation_messages;
  readonly minDate = new Date();
  readonly maxDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1));

  /** Only these roles may pick any doctor; everybody else gets the doctor field locked to their own id. */
  readonly doctorPickerRoles: string[] = [ROLES.Admin, ROLES.SuperAdmin];
  readonly currentUserRoles: string[] = this.session.read().roles;
  readonly loggedInDoctorId: string = this.session.read().id;

  readonly DoctorHolidayForm = this.fb.group({
    doctorId: this.fb.control<string | null>(null, Validators.required),
    fromDate: this.fb.control<Date | string>('', [NoWhitespaceValidator, Validators.required]),
    toDate: this.fb.control<Date | string>('', [NoWhitespaceValidator, Validators.required]),
    reason: [
      '',
      [NoWhitespaceValidator, Validators.required, Validators.pattern(Patterns.titleRegex), Validators.minLength(4), Validators.maxLength(150)],
    ],
  });

  readonly doctorList = signal<IdoctorDto[]>([]);
  private readonly status = toSignal(this.DoctorHolidayForm.statusChanges, { initialValue: this.DoctorHolidayForm.status });
  readonly formInvalid = computed(() => this.status() === 'INVALID');

  private readonly pending = signal(0);
  readonly loading = computed(() => this.pending() > 0);

  ngOnInit(): void {
    this.getAllDoctors();
    if (this.data.doctorHolidayId) {
      this.getDoctorHoliday(this.data.doctorHolidayId);
    }
  }

  getAllDoctors(): void {
    this.begin();
    this.lookUp
      .getAllDoctors()
      .pipe(finalize(() => this.end()))
      .subscribe((doctors) => this.doctorList.set(doctors));
  }

  private getDoctorHoliday(doctorHolidayId: string): void {
    this.begin();
    this.service
      .getByIdDoctorHoliday({ doctorHolidayId })
      .pipe(finalize(() => this.end()))
      .subscribe({
        next: (result) => {
          if (result.success && result.data) {
            const { doctorId, fromDate, toDate, reason } = result.data;
            this.DoctorHolidayForm.patchValue({ doctorId, fromDate, toDate, reason });
          }
        },
        error: () => showErrorMessage(ResultMessages.serverError),
      });
  }

  AddEdit(): void {
    if (this.DoctorHolidayForm.invalid) return;
    this.handleDateSelection('fromDate');
    this.handleDateSelection('toDate');
    const raw = this.DoctorHolidayForm.getRawValue();
    this.begin();
    this.service
      .addEditDoctorHoliday({
        ...(this.data.doctorHolidayId ? { doctorHolidayId: this.data.doctorHolidayId } : {}),
        doctorId: raw.doctorId ?? '',
        fromDate: this.asIso(raw.fromDate),
        toDate: this.asIso(raw.toDate),
        reason: raw.reason,
      })
      .pipe(finalize(() => this.end()))
      .subscribe((response) => {
        if (response.success) {
          this.dialogRef.close(true);
        }
      });
  }

  /** Turns a picked date into a UTC ISO string that keeps the local calendar day, clamped to `maxDate`. */
  handleDateSelection(fieldName: 'fromDate' | 'toDate'): void {
    const control = this.DoctorHolidayForm.controls[fieldName];
    const value = control.value;
    if (!value) {
      control.setValue('');
      return;
    }

    const selectedDate = new Date(value);
    if (isNaN(selectedDate.getTime())) {
      control.setValue('');
      return;
    }
    if (selectedDate > this.maxDate) {
      control.setValue(this.maxDate);
      return;
    }

    selectedDate.setMinutes(selectedDate.getMinutes() - selectedDate.getTimezoneOffset());
    control.setValue(selectedDate.toISOString());
  }

  closeClick(): void {
    this.dialogRef.close();
  }

  private asIso(value: Date | string): string {
    return value instanceof Date ? value.toISOString() : value;
  }

  private begin(): void {
    this.pending.update((n) => n + 1);
  }

  private end(): void {
    this.pending.update((n) => n - 1);
  }
}

